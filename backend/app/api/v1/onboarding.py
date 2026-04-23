from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from datetime import datetime
import secrets
import string

from ...database import get_db
from ...models.system import OnboardingToken, Notification
from ...models.lead import Lead
from ...models.client import Client, User
from ...models.admin import Admin
from ...models.plan import Plan
from ...schemas.response import SuccessResponse
from ...utils.email import send_email

router = APIRouter()

@router.get("/{token}", response_model=SuccessResponse)
async def get_onboarding_data(token: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(OnboardingToken)
        .where(OnboardingToken.token == token)
    )
    ot = result.scalars().first()
    
    if not ot:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Invalid token", "code": "INVALID_TOKEN"})
    
    if ot.expires_at < datetime.utcnow():
        ot.status = "expired"
        await db.commit()
        return {
            "success": False,
            "message": "Link expired. Contact your sales rep.",
            "data": None
        }
    
    if ot.status == "pending":
        ot.status = "opened"
        ot.opened_at = datetime.utcnow()
        await db.commit()

    # Get lead and plan info
    lead_result = await db.execute(select(Lead).where(Lead.id == ot.lead_id))
    lead = lead_result.scalars().first()
    
    plan_result = await db.execute(select(Plan).options(selectinload(Plan.modules)).where(Plan.id == ot.plan_id))
    plan = plan_result.scalars().first()

    return {
        "success": True,
        "message": "Onboarding data fetched",
        "data": {
            "lead": lead,
            "plan": plan,
            "selected_modules": ot.selected_modules,
            "billing_cycle": ot.billing_cycle,
            "total_amount_paise": ot.total_amount_paise,
            "discount_percentage": ot.discount_percentage
        }
    }

@router.post("/{token}/submit", response_model=SuccessResponse)
async def submit_onboarding(token: str, body: dict, db: AsyncSession = Depends(get_db)):
    # body: { restaurant_details, documents (R2 URLs), razorpay_payment_id }
    result = await db.execute(select(OnboardingToken).where(OnboardingToken.token == token))
    ot = result.scalars().first()
    
    if not ot:
        raise HTTPException(status_code=400, detail={"success": False, "message": "Invalid token", "code": "INVALID_TOKEN"})
    if ot.status == "completed" or ot.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail={"success": False, "message": "Invalid or expired token", "code": "INVALID_TOKEN"})

    # 1. Create Client
    lead_result = await db.execute(select(Lead).where(Lead.id == ot.lead_id))
    lead = lead_result.scalars().first()
    
    # Generate org_code (VAYU-{CITY_CODE}-{5 digit number})
    city_code = lead.city[:3].upper() if lead.city else "GEN"
    import random
    org_code = f"VAYU-{city_code}-{random.randint(10000, 99999)}"
    
    client = Client(
        owner_name=lead.name,
        email=lead.email,
        mobile=lead.phone,
        hotel_name=lead.hotel_name,
        org_code=org_code,
        plan_id=ot.plan_id,
        selected_modules=ot.selected_modules,
        documents=body.get("documents"),
        status="active"
    )
    db.add(client)
    await db.flush() # Get client ID

    # 2. Create User
    username = (lead.hotel_name or "vayuowner").lower().replace(" ", "")[:10] + str(random.randint(100, 999))
    password = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(8))
    from ...utils.auth import get_password_hash
    
    user = User(
        client_id=client.id,
        username=username,
        email=lead.email,
        hashed_password=get_password_hash(password),
        role="owner",
        full_name=lead.name,
        phone_number=lead.phone
    )
    db.add(user)

    # 3. Update status
    ot.status = "completed"
    ot.completed_at = datetime.utcnow()
    lead.status = "converted"
    superadmins = (await db.execute(select(Admin).where(Admin.role == "superadmin", Admin.is_active == True))).scalars().all()
    for sa in superadmins:
        db.add(
            Notification(
                admin_id=sa.id,
                type="onboarding_completed",
                title="New customer onboarded",
                message=f"{lead.hotel_name or lead.name} completed onboarding",
                entity_type="client",
                entity_id=str(client.id),
            )
        )
    
    await db.commit()

    await send_email(
        lead.email,
        "Welcome to Vayu POS - Your credentials",
        f"Username: {username}\nPassword: {password}\nOrg Code: {org_code}",
        subtype="plain",
    )

    return {
        "success": True,
        "message": "Onboarding completed successfully",
        "data": {
            "username": username,
            "org_code": org_code
        }
    }
