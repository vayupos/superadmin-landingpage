from fastapi import APIRouter, Depends, HTTPException, status, Request, BackgroundTasks
from sqlalchemy.orm import Session
from app.database import get_db, SessionLocal
from app.models.lead import Lead
from app.models.client import Client
from app.models.email_template import EmailTemplate
from app.models.pricing import PricingBundle
from app.schemas.lead import LeadCreate, LeadResponse
from app.utils.email import send_email
import json
import os

router = APIRouter()

@router.post("/contact", response_model=LeadResponse)
async def create_lead(request: Request, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """
    Accepts form data from landing page.
    1. Saves Lead record.
    2. Automatically creates Client record in 'mail_sent' status.
    3. Triggers onboarding email.
    """
    # 1. READ RAW DATA
    raw_body = await request.body()
    try:
        data = json.loads(raw_body)
        print(f"RAW DATA RECEIVED AT BACKEND: {json.dumps(data, indent=2)}")
    except Exception as e:
        print(f"COULD NOT PARSE RAW BODY: {e}")
        raise HTTPException(status_code=400, detail="Invalid JSON")

    # 2. VALIDATE WITH SCHEMA
    try:
        lead_in = LeadCreate(**data)
    except Exception as e:
        print(f"SCHEMA VALIDATION FAILED IN ROUTE: {e}")
        raise HTTPException(status_code=422, detail=str(e))

    # 3. SAVE TO LEAD TABLE
    db_lead = Lead(
        name=lead_in.name,
        email=lead_in.email,
        phone=lead_in.phone,
        hotel_name=lead_in.hotel_name,
        license_number=lead_in.license_number,
        city=lead_in.city,
        branches=lead_in.branches,
        message=lead_in.message,
        status="verified", # Auto-verify interest
        selected_plan=lead_in.selected_plan
    )
    db.add(db_lead)
    
    # 4. AUTO-CREATE CLIENT ENTRY (Start the onboarding journey)
    # Check if client already exists first
    existing_client = db.query(Client).filter(Client.email == lead_in.email).first()
    if not existing_client:
        # Pre-select modules based on the plan
        selected_modules = []
        discount = "0"
        bundle = db.query(PricingBundle).filter(PricingBundle.name == lead_in.selected_plan).first()
        if bundle:
            selected_modules = bundle.modules
            discount = str(bundle.discount)

        db_client = Client(
            owner_name=lead_in.name,
            email=lead_in.email,
            mobile=lead_in.phone,
            hotel_name=lead_in.hotel_name,
            hotel_city=lead_in.city,
            hotel_license_number=lead_in.license_number,
            selected_plan=lead_in.selected_plan,
            selected_modules=selected_modules,
            discount=discount,
            status="mail_sent"
        )
        db.add(db_client)

    db.commit()
    db.refresh(db_lead)
    
    print(f"Lead & Client records saved! ID: {db_lead.id}")

    # 5. SEND ONBOARDING EMAIL IN BACKGROUND
    background_tasks.add_task(trigger_onboarding_email, db_lead.id)
    
    return db_lead

async def trigger_onboarding_email(lead_id: int):
    """
    Sends an email with a custom onboarding link.
    Uses its own DB session since it runs in the background.
    """
    db = SessionLocal()
    try:
        # Fetch the lead with the fresh session
        lead = db.query(Lead).filter(Lead.id == lead_id).first()
        if not lead:
            print(f"Background: Lead {lead_id} not found")
            return

        # Try to find 'Onboarding' template
        template = db.query(EmailTemplate).filter(EmailTemplate.name == "Onboarding").first()
        
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
        onboarding_link = f"{frontend_url}/onboarding-form"

        if template:
            subject = template.subject.replace("{{owner_name}}", lead.name).replace("{{hotel_name}}", lead.hotel_name or "Your Hotel")
            message = template.body

            # Replace standard placeholders
            message = message.replace("{{owner_name}}", lead.name)
            message = message.replace("{{hotel_name}}", lead.hotel_name or "Your Hotel")
            message = message.replace("{{plan}}", lead.selected_plan or "Custom")
            message = message.replace("{{modules}}", lead.selected_plan or "POS")
            
            # Add onboarding link
            if "{{onboarding_link}}" in message:
                message = message.replace("{{onboarding_link}}", f'<a href="{onboarding_link}" style="background-color: #0d9488; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Start Onboarding Now</a>')
            else:
                message += f'<br><br><div style="text-align: center;"><a href="{onboarding_link}" style="background-color: #0d9488; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Click Here to Complete Your Onboarding</a></div>'
            
            await send_email(lead.email, subject, message)
            print(f"Background: Onboarding email sent to {lead.email}")
        else:
            # Fallback text if no template
            subject = "Welcome to Vayu POS - Ready to start?"
            message = f"Hello {lead.name}, please complete your hotel details here: {onboarding_link}"
            await send_email(lead.email, subject, message)
    except Exception as e:
        print(f"Background: Failed to send onboarding email: {e}")
    finally:
        db.close()
