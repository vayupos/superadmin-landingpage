from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_
from sqlalchemy.orm import selectinload
from datetime import datetime, timezone, date
from decimal import Decimal
import re

from ...database import get_db
from ...models.system import PlatformSetting, LandingFeature, Offer, Notification
from ...models.admin import Admin
from ...models.lead import Lead
from ...models.plan import Plan
from ...schemas.landing import LeadCreate
from ...schemas.response import SuccessResponse

router = APIRouter()
post_lead_router = APIRouter() # Separate router for /api/v1/leads

@router.get("/config", response_model=SuccessResponse)
async def get_landing_config(db: AsyncSession = Depends(get_db)):
    # 1. Read from platform_settings
    result = await db.execute(select(PlatformSetting))
    settings = result.scalars().all()
    
    config = {
        "site": {},
        "hero": {},
        "stats": {},
        "about": {},
        "footer": {}
    }
    
    for s in settings:
        cat = s.category if s.category in config else "site"
        config[cat][s.key] = s.value

    # 2. Read from landing_features
    result = await db.execute(
        select(LandingFeature)
        .where(LandingFeature.is_active == True, LandingFeature.is_deleted == False)
        .order_by(LandingFeature.display_order)
    )
    features = result.scalars().all()

    # 3. Read from offers
    today = date.today()
    result = await db.execute(
        select(Offer)
        .where(
            Offer.is_active == True, 
            Offer.is_deleted == False,
            Offer.start_date <= today,
            Offer.end_date >= today
        )
        .order_by(Offer.start_date.desc())
    )
    offers = result.scalars().all()

    return {
        "success": True,
        "message": "Landing config fetched",
        "data": {
            "site": config.get("site", {}),
            "hero": config.get("hero", {}),
            "stats": config.get("stats", {}),
            "about": config.get("about", {}),
            "features": features,
            "offers": offers
        }
    }

@router.get("/plans", response_model=SuccessResponse)
async def get_landing_plans(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Plan)
        .options(selectinload(Plan.modules))
        .where(Plan.is_active == True, Plan.is_deleted == False)
        .order_by(Plan.base_price_paise.asc())
    )
    plans = result.scalars().all()

    return {
        "success": True,
        "message": "Plans fetched",
        "data": {
            "plans": plans,
            "custom_plan": {
                "name": "Enterprise",
                "description": "Custom solution for large chains",
                "contact_required": True
            }
        }
    }

@post_lead_router.post("/leads", response_model=SuccessResponse)
async def create_lead(lead_in: LeadCreate, db: AsyncSession = Depends(get_db)):
    # Validate Indian phone format (+91XXXXXXXXXX or 10 digits starting 6-9)
    phone_pattern = re.compile(r"^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$")
    if not phone_pattern.match(lead_in.phone):
        raise HTTPException(
            status_code=400,
            detail={"success": False, "message": "Invalid Indian phone number", "code": "INVALID_PHONE"}
        )

    # Check duplicate
    result = await db.execute(
        select(Lead).where(or_(Lead.phone == lead_in.phone, Lead.email == lead_in.email))
    )
    existing_lead = result.scalars().first()
    is_duplicate = True if existing_lead else False

    normalized_phone = re.sub(r"\D", "", lead_in.phone)
    if normalized_phone.startswith("91") and len(normalized_phone) == 12:
        normalized_phone = normalized_phone[2:]

    new_lead = Lead(
        name=lead_in.full_name,
        email=lead_in.email,
        phone=normalized_phone,
        hotel_name=lead_in.restaurant_name,
        city=lead_in.city,
        message=lead_in.message,
        status="new",
        source="website_contact_form",
        is_duplicate_flagged=is_duplicate
    )
    
    db.add(new_lead)
    await db.commit()
    await db.refresh(new_lead)

    # Create notification for all superadmin users
    superadmins_result = await db.execute(
        select(Admin).where(Admin.role == "superadmin", Admin.is_active == True)
    )
    superadmins = superadmins_result.scalars().all()
    for sa in superadmins:
        db.add(
            Notification(
                admin_id=sa.id,
                type="new_lead",
                title="New Lead Received",
                message=f"New lead from {lead_in.full_name} ({lead_in.restaurant_name or 'N/A'})",
                entity_type="lead",
                entity_id=str(new_lead.id),
            )
        )
    await db.commit()

    return {
        "success": True,
        "message": "Lead submitted successfully",
        "data": {"lead_id": new_lead.id}
    }
