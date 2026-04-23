from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_, func
from sqlalchemy.orm import selectinload
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Optional, Any
import os
import secrets
import string
import asyncio
import boto3
import httpx

from ...database import get_db
from ...models.admin import Admin
from ...models.lead import Lead
from ...models.plan import Plan, Module
from ...models.client import Client
from ...models.system import (
    CommunicationLog,
    ActivityLog,
    Notification,
    RecycleBin,
    OnboardingToken,
    PlatformSetting,
)
from ...utils.auth import verify_password, create_access_token, decode_token
from ...utils.email import send_email
from ...schemas.admin import AdminLogin, LeadUpdateStatus, LeadAssign, CommunicationLogCreate
from ...schemas.response import SuccessResponse

router = APIRouter()
bearer = HTTPBearer(auto_error=False)
VALID_STATUS_TRANSITIONS = {
    "new": ["contacted", "rejected"],
    "contacted": ["demo_scheduled", "rejected"],
    "demo_scheduled": ["demo_shown", "rejected"],
    "demo_shown": ["follow_up", "rejected"],
    "follow_up": ["trial_active", "rejected"],
    "trial_active": ["converted", "rejected"],
    "converted": [],
    "rejected": [],
}


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


async def log_activity(
    db: AsyncSession,
    actor: dict[str, Any],
    action: str,
    entity_type: Optional[str] = None,
    entity_id: Optional[str] = None,
    details: Optional[dict[str, Any]] = None,
    ip_address: Optional[str] = None,
) -> None:
    db.add(
        ActivityLog(
            actor_type="admin",
            actor_id=str(actor["id"]),
            actor_name=actor.get("name"),
            action=action,
            entity_type=entity_type,
            entity_id=str(entity_id) if entity_id else None,
            details=details or {},
            ip_address=ip_address,
        )
    )


async def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    db: AsyncSession = Depends(get_db),
):
    if not credentials:
        raise HTTPException(status_code=401, detail="Missing bearer token")
    payload = decode_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    admin_id = payload.get("sub")
    result = await db.execute(select(Admin).where(Admin.id == int(admin_id), Admin.is_active == True))
    admin = result.scalars().first()
    if not admin:
        raise HTTPException(status_code=401, detail="Admin not found or inactive")
    return {"id": admin.id, "role": admin.role, "email": admin.email, "name": admin.full_name}


@router.post("/auth/login", response_model=SuccessResponse)
async def admin_login(login_data: AdminLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Admin).where(Admin.email == login_data.email))
    admin = result.scalars().first()
    if not admin or not verify_password(login_data.password, admin.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(
        data={"sub": str(admin.id), "email": admin.email, "role": admin.role, "name": admin.full_name}
    )
    return {
        "success": True,
        "message": "Login successful",
        "data": {
            "token": token,
            "admin": {"id": admin.id, "email": admin.email, "role": admin.role, "name": admin.full_name},
        },
    }


@router.get("/leads", response_model=SuccessResponse)
async def get_leads(
    status: Optional[str] = None,
    assigned_admin_id: Optional[int] = None,
    city: Optional[str] = None,
    source: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1),
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin),
):
    query = select(Lead).where(Lead.is_deleted == False)
    if admin["role"] == "sales":
        query = query.where(Lead.assigned_admin_id == admin["id"])
    elif assigned_admin_id is not None:
        query = query.where(Lead.assigned_admin_id == assigned_admin_id)
    if status:
        query = query.where(Lead.status == status)
    if city:
        query = query.where(Lead.city == city)
    if source:
        query = query.where(Lead.source == source)
    if date_from:
        query = query.where(Lead.created_at >= datetime.fromisoformat(date_from))
    if date_to:
        query = query.where(Lead.created_at <= datetime.fromisoformat(date_to))
    if search:
        query = query.where(
            or_(
                Lead.name.ilike(f"%{search}%"),
                Lead.email.ilike(f"%{search}%"),
                Lead.phone.ilike(f"%{search}%"),
                Lead.hotel_name.ilike(f"%{search}%"),
            )
        )
    total = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar() or 0
    result = await db.execute(
        query.options(selectinload(Lead.assigned_admin))
        .order_by(Lead.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    leads = result.scalars().all()
    return {
        "success": True,
        "message": "Leads fetched",
        "data": {"leads": leads, "pagination": {"total": total, "page": page, "limit": limit}},
    }


@router.get("/leads/{id}", response_model=SuccessResponse)
async def get_lead_detail(id: int, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    result = await db.execute(
        select(Lead)
        .options(selectinload(Lead.assigned_admin), selectinload(Lead.communication_logs))
        .where(Lead.id == id, Lead.is_deleted == False)
    )
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    if admin["role"] == "sales" and lead.assigned_admin_id != admin["id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    return {"success": True, "message": "Lead detail fetched", "data": lead}


@router.post("/leads", response_model=SuccessResponse)
async def create_manual_lead(body: dict, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    if body.get("source") not in {"phone_inquiry", "walk_in"}:
        raise HTTPException(status_code=400, detail="source must be phone_inquiry or walk_in")
    lead = Lead(
        name=body["full_name"],
        email=body["email"],
        phone=body["phone"],
        hotel_name=body.get("restaurant_name"),
        city=body.get("city"),
        message=body.get("message"),
        source=body["source"],
        status="new",
    )
    db.add(lead)
    await db.flush()
    await log_activity(db, admin, "lead.created", "lead", str(lead.id), {"source": body["source"]}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Lead created manually", "data": lead}


@router.put("/leads/{id}", response_model=SuccessResponse)
async def update_lead(id: int, body: dict, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    result = await db.execute(select(Lead).where(Lead.id == id, Lead.is_deleted == False))
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    before = {"status": lead.status, "city": lead.city, "assigned_admin_id": lead.assigned_admin_id}
    for key in ["name", "email", "phone", "hotel_name", "city", "message", "source", "assigned_admin_id"]:
        if key in body:
            setattr(lead, key, body[key])
    await log_activity(db, admin, "lead.updated", "lead", str(id), {"before": before, "after": body}, request.client.host if request.client else None)
    await db.commit()
    await db.refresh(lead)
    return {"success": True, "message": "Lead updated", "data": lead}


@router.patch("/leads/{id}/status", response_model=SuccessResponse)
async def update_lead_status(id: int, status_update: LeadUpdateStatus, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    result = await db.execute(select(Lead).where(Lead.id == id, Lead.is_deleted == False))
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    next_allowed = VALID_STATUS_TRANSITIONS.get(lead.status, [])
    if status_update.status not in next_allowed:
        raise HTTPException(status_code=400, detail=f"Invalid transition {lead.status} -> {status_update.status}")
    if status_update.status == "rejected" and not status_update.rejection_reason:
        raise HTTPException(status_code=400, detail="rejection_reason is required for rejected status")
    old_status = lead.status
    lead.status = status_update.status
    if status_update.rejection_reason:
        lead.rejection_reason = status_update.rejection_reason
    await log_activity(
        db,
        admin,
        "lead.status_changed",
        "lead",
        str(id),
        {"before": old_status, "after": status_update.status, "rejection_reason": status_update.rejection_reason},
        request.client.host if request.client else None,
    )
    await db.commit()
    await db.refresh(lead)
    return {"success": True, "message": f"Lead status updated to {status_update.status}", "data": lead}


@router.patch("/leads/{id}/assign", response_model=SuccessResponse)
async def assign_lead(id: int, body: LeadAssign, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    if admin["role"] != "superadmin":
        raise HTTPException(status_code=403, detail="Only superadmins can assign leads")
    result = await db.execute(select(Lead).where(Lead.id == id, Lead.is_deleted == False))
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    lead.assigned_admin_id = body.admin_id
    db.add(
        Notification(
            admin_id=body.admin_id,
            type="lead_assigned",
            title="Lead Assigned",
            message=f"You have been assigned lead {lead.name}",
            entity_type="lead",
            entity_id=str(id),
        )
    )
    await log_activity(db, admin, "lead.assigned", "lead", str(id), {"assigned_admin_id": body.admin_id}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Lead assigned successfully"}


@router.delete("/leads/{id}", response_model=SuccessResponse)
async def delete_lead(id: int, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    result = await db.execute(select(Lead).where(Lead.id == id, Lead.is_deleted == False))
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    lead.is_deleted = True
    db.add(
        RecycleBin(
            entity_type="lead",
            entity_id=str(id),
            entity_data={"id": lead.id, "name": lead.name, "email": lead.email, "phone": lead.phone},
            deleted_by=admin["id"],
            expires_at=utcnow() + timedelta(days=30),
        )
    )
    await log_activity(db, admin, "lead.deleted", "lead", str(id), {}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Lead deleted (soft)"}


@router.post("/leads/{id}/communication", response_model=SuccessResponse)
async def add_comm_log(id: int, body: CommunicationLogCreate, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    db.add(
        CommunicationLog(
            entity_type="lead",
            entity_id=id,
            admin_id=admin["id"],
            comm_type=body.comm_type,
            subject=body.subject,
            content=body.content,
            outcome=body.outcome,
            follow_up_date=datetime.fromisoformat(body.follow_up_date) if body.follow_up_date else None,
        )
    )
    await db.commit()
    return {"success": True, "message": "Communication logged"}


@router.post("/leads/{id}/start-onboarding", response_model=SuccessResponse)
async def start_onboarding(id: int, body: dict, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    result = await db.execute(select(Lead).where(Lead.id == id, Lead.is_deleted == False))
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    plan = (await db.execute(select(Plan).options(selectinload(Plan.modules)).where(Plan.id == body["plan_id"]))).scalars().first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    selected_module_ids = body.get("selected_module_ids", [])
    selected_modules = [m for m in plan.modules if m.id in selected_module_ids] if selected_module_ids else list(plan.modules)
    modules_sum = sum((m.price_paise or 0) for m in selected_modules)
    total = (plan.base_price_paise or 0) + modules_sum
    discount_pct = Decimal(str(body.get("discount_percentage", 0)))
    total_after_discount = int(total * (Decimal("1.0") - (discount_pct / Decimal("100"))))
    token = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(32))
    onboarding = OnboardingToken(
        lead_id=id,
        plan_id=body["plan_id"],
        selected_modules=[m.id for m in selected_modules],
        billing_cycle=body["billing_cycle"],
        discount_percentage=discount_pct,
        total_amount_paise=max(0, total_after_discount),
        token=token,
        expires_at=utcnow() + timedelta(hours=72),
        status="pending",
        created_by=admin["id"],
    )
    db.add(onboarding)
    if lead.status == "new":
        lead.status = "contacted"
    link = f"https://app.vayupos.com/onboarding/{token}"
    await send_email(
        lead.email,
        "Complete your onboarding - Vayu POS",
        f"Hi {lead.name}, complete onboarding using this secure link: {link}",
        subtype="plain",
    )
    await db.commit()
    return {"success": True, "message": "Onboarding link generated", "data": {"onboarding_link": link}}


@router.get("/customers", response_model=SuccessResponse)
async def get_customers(
    plan_id: Optional[int] = None,
    status: Optional[str] = None,
    city: Optional[str] = None,
    relationship_manager_id: Optional[int] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1),
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin),
):
    query = select(Client).where(Client.is_deleted == 0)
    if admin["role"] == "support":
        pass
    if plan_id:
        query = query.where(Client.plan_id == plan_id)
    if status:
        query = query.where(Client.status == status)
    if city:
        query = query.where(Client.hotel_city == city)
    if relationship_manager_id:
        query = query.where(Client.verified_by == relationship_manager_id)
    if search:
        query = query.where(
            or_(
                Client.hotel_name.ilike(f"%{search}%"),
                Client.org_code.ilike(f"%{search}%"),
                Client.mobile.ilike(f"%{search}%"),
                Client.email.ilike(f"%{search}%"),
            )
        )
    total = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar() or 0
    customers = (
        await db.execute(query.order_by(Client.created_at.desc()).offset((page - 1) * limit).limit(limit))
    ).scalars().all()
    return {"success": True, "message": "Customers fetched", "data": {"customers": customers, "pagination": {"total": total, "page": page, "limit": limit}}}


@router.get("/customers/{id}", response_model=SuccessResponse)
async def get_customer_detail(id: int, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    customer = (
        await db.execute(select(Client).options(selectinload(Client.plan)).where(Client.id == id, Client.is_deleted == 0))
    ).scalars().first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    comm_logs = (
        await db.execute(
            select(CommunicationLog).where(
                CommunicationLog.entity_type == "customer",
                CommunicationLog.entity_id == id,
            )
        )
    ).scalars().all()
    return {"success": True, "message": "Customer detail fetched", "data": {"customer": customer, "communication_logs": comm_logs}}


@router.patch("/customers/{id}/verify", response_model=SuccessResponse)
async def verify_customer(id: int, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    customer = (await db.execute(select(Client).where(Client.id == id, Client.is_deleted == 0))).scalars().first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    customer.is_verified = True
    customer.verified_at = utcnow()
    customer.verified_by = admin["id"]
    await send_email(customer.email, "Account verified", "Your Vayu POS account has been verified.", subtype="plain")
    await log_activity(db, admin, "customer.verified", "customer", str(id), {}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Customer verified"}


@router.patch("/customers/{id}/suspend", response_model=SuccessResponse)
async def suspend_customer(id: int, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    customer = (await db.execute(select(Client).where(Client.id == id, Client.is_deleted == 0))).scalars().first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    customer.status = "suspended"
    await log_activity(db, admin, "customer.suspended", "customer", str(id), {}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Customer suspended"}


@router.patch("/customers/{id}/unlock", response_model=SuccessResponse)
async def unlock_customer(id: int, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    customer = (await db.execute(select(Client).where(Client.id == id, Client.is_deleted == 0))).scalars().first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    customer.status = "active"
    await log_activity(db, admin, "customer.unlocked", "customer", str(id), {}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Customer unlocked"}


@router.get("/plans", response_model=SuccessResponse)
async def get_all_plans(db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    plans = (await db.execute(select(Plan).options(selectinload(Plan.modules)).order_by(Plan.created_at.desc()))).scalars().all()
    return {"success": True, "message": "Plans fetched", "data": plans}


@router.post("/plans", response_model=SuccessResponse)
async def create_plan(body: dict, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    module_ids = body.pop("module_ids", [])
    plan = Plan(**body)
    if module_ids:
        modules = (await db.execute(select(Module).where(Module.id.in_(module_ids), Module.is_deleted == False))).scalars().all()
        plan.modules = modules
    db.add(plan)
    await db.flush()
    await log_activity(db, admin, "plan.created", "plan", str(plan.id), {"module_ids": module_ids}, request.client.host if request.client else None)
    await db.commit()
    await db.refresh(plan)
    return {"success": True, "message": "Plan created", "data": plan}


@router.put("/plans/{id}", response_model=SuccessResponse)
async def update_plan(id: int, body: dict, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    plan = (await db.execute(select(Plan).options(selectinload(Plan.modules)).where(Plan.id == id))).scalars().first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    module_ids = body.pop("module_ids", None)
    for key, value in body.items():
        setattr(plan, key, value)
    if module_ids is not None:
        modules = (await db.execute(select(Module).where(Module.id.in_(module_ids), Module.is_deleted == False))).scalars().all()
        plan.modules = modules
    await log_activity(db, admin, "plan.updated", "plan", str(id), {"module_ids": module_ids}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Plan updated", "data": plan}


@router.get("/modules", response_model=SuccessResponse)
async def get_all_modules(db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    modules = (await db.execute(select(Module).where(Module.is_active == True, Module.is_deleted == False))).scalars().all()
    return {"success": True, "message": "Modules fetched", "data": modules}


@router.get("/settings/website", response_model=SuccessResponse)
async def get_website_settings(db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    settings = (await db.execute(select(PlatformSetting))).scalars().all()
    grouped: dict[str, dict[str, Any]] = {}
    for s in settings:
        grouped.setdefault(s.category, {})[s.key] = s.value
    return {"success": True, "message": "Website settings fetched", "data": grouped}


@router.put("/settings/website", response_model=SuccessResponse)
async def update_website_settings(body: dict, request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    for category, settings in body.items():
        for key, value in settings.items():
            existing = (await db.execute(select(PlatformSetting).where(PlatformSetting.key == key))).scalars().first()
            if existing:
                existing.value = str(value)
                existing.category = category
                existing.updated_by = admin["id"]
            else:
                db.add(
                    PlatformSetting(
                        key=key,
                        value=str(value),
                        category=category,
                        updated_by=admin["id"],
                    )
                )
    await log_activity(db, admin, "website.settings_updated", "website", None, body, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Website settings updated"}


@router.post("/settings/website/publish", response_model=SuccessResponse)
async def publish_website(request: Request, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    webhook_url = os.getenv("CLOUDFLARE_PAGES_WEBHOOK_URL")
    if webhook_url:
        async with httpx.AsyncClient(timeout=15) as client:
            await client.post(webhook_url)
    await log_activity(db, admin, "website.published", "website", None, {}, request.client.host if request.client else None)
    await db.commit()
    return {"success": True, "message": "Website publish triggered"}


@router.post("/settings/upload-image", response_model=SuccessResponse)
async def upload_image(file: UploadFile = File(...), admin=Depends(get_current_admin)):
    access_key = os.getenv("CLOUDFLARE_R2_ACCESS_KEY")
    secret_key = os.getenv("CLOUDFLARE_R2_SECRET_KEY")
    bucket_name = os.getenv("CLOUDFLARE_R2_BUCKET")
    endpoint_url = os.getenv("CLOUDFLARE_R2_ENDPOINT")
    public_url = os.getenv("CLOUDFLARE_R2_PUBLIC_URL", "https://files.vayupos.com")
    if not all([access_key, secret_key, bucket_name, endpoint_url]):
        raise HTTPException(status_code=500, detail="R2 configuration missing")
    s3 = boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="auto",
    )
    file_name = f"uploads/{int(datetime.now().timestamp())}_{file.filename}"
    await asyncio.to_thread(
        s3.upload_fileobj, file.file, bucket_name, file_name, ExtraArgs={"ContentType": file.content_type}
    )
    return {"success": True, "message": "Image uploaded", "data": {"url": f"{public_url.rstrip('/')}/{file_name}"}}


@router.get("/notifications", response_model=SuccessResponse)
async def get_notifications(
    is_read: Optional[bool] = None,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin),
):
    query = select(Notification).where(Notification.admin_id == admin["id"])
    if is_read is None:
        query = query.where(Notification.is_read == False)
    else:
        query = query.where(Notification.is_read == is_read)
    notifications = (await db.execute(query.order_by(Notification.created_at.desc()))).scalars().all()
    unread_count = (
        await db.execute(
            select(func.count()).select_from(Notification).where(
                Notification.admin_id == admin["id"], Notification.is_read == False
            )
        )
    ).scalar() or 0
    return {"success": True, "message": "Notifications fetched", "data": {"notifications": notifications, "unread_count": unread_count}}


@router.patch("/notifications/{id}/read", response_model=SuccessResponse)
async def mark_read(id: str, db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    notification = (
        await db.execute(select(Notification).where(Notification.id == id, Notification.admin_id == admin["id"]))
    ).scalars().first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    notification.is_read = True
    notification.read_at = utcnow()
    await db.commit()
    return {"success": True, "message": "Notification marked as read"}


@router.patch("/notifications/read-all", response_model=SuccessResponse)
async def mark_all_read(db: AsyncSession = Depends(get_db), admin=Depends(get_current_admin)):
    result = await db.execute(select(Notification).where(Notification.admin_id == admin["id"], Notification.is_read == False))
    items = result.scalars().all()
    for item in items:
        item.is_read = True
        item.read_at = utcnow()
    await db.commit()
    return {"success": True, "message": "All notifications marked as read"}
