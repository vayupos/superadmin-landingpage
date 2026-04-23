import os
import logging
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from dotenv import load_dotenv
from pydantic import EmailStr

load_dotenv()

# Logger setup
logger = logging.getLogger("vayu_email")
logging.basicConfig(level=logging.INFO)

# Email connection configuration
# Using defaults if not set in .env
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME", ""),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD", ""),
    MAIL_FROM=os.getenv("MAIL_FROM", "info@vayupos.com"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER", "smtp.gmail.com"),
    MAIL_FROM_NAME=os.getenv("MAIL_FROM_NAME", "Vayu POS"),
    MAIL_STARTTLS=os.getenv("MAIL_TLS", "True") == "True",
    MAIL_SSL_TLS=os.getenv("MAIL_SSL", "False") == "True",
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

async def send_email(email_to: str, subject: str, body: str, subtype: str = "html"):
    """
    Sends an email asynchronously using FastAPI-Mail.
    """
    logger.info(f"Attempting to send email to: {email_to}")
    logger.info(f"Email Subject: {subject}")
    
    if not conf.MAIL_USERNAME or not conf.MAIL_PASSWORD:
        logger.warning(f"Email credentials not set. Skipping email to {email_to}")
        # Return success false during local dev if no creds
        return False

    message = MessageSchema(
        subject=subject,
        recipients=[email_to],
        body=body,
        subtype=subtype
    )

    fm = FastMail(conf)
    try:
        await fm.send_message(message)
        logger.info(f"Email sent successfully to {email_to}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {email_to}: {str(e)}")
        return False
