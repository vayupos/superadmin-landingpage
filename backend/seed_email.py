from app.database import SessionLocal
from app.models.email_template import EmailTemplate

def seed_template():
    db = SessionLocal()
    # Check if Onboarding template exists
    existing = db.query(EmailTemplate).filter(EmailTemplate.name == "Onboarding").first()
    
    if not existing:
        print("Seeding default Onboarding template...")
        new_template = EmailTemplate(
            name="Onboarding",
            subject="Welcome to Vayu POS - Ready for Your Demo?",
            body="""
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h1 style="color: #0d9488;">Hello {{owner_name}}!</h1>
                <p>Thank you for requesting a demo for <strong>{{hotel_name}}</strong>.</p>
                <p>We are excited to help you streamline your operations. Our team will contact you shortly to schedule a walkthrough of the system.</p>
                
                <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="margin-top: 0;">Selected Configuration:</h3>
                    <ul style="list-style: none; padding-left: 0;">
                        <li><strong>Plan:</strong> {{plan}}</li>
                        <li><strong>Included Modules:</strong> {{modules}}</li>
                    </ul>
                </div>
                
                <p>If you have any urgent questions, feel free to reply to this email.</p>
                <p>Best Regards,<br><strong>The Vayu POS Team</strong></p>
            </div>
            """
        )
        db.add(new_template)
        db.commit()
        print("Success: Onboarding template seeded!")
    else:
        print("Email template 'Onboarding' already exists.")
    
    db.close()

if __name__ == "__main__":
    seed_template()
