from fastapi import APIRouter
from pydantic import BaseModel, EmailStr, Field, AliasChoices

router = APIRouter(prefix="/contact", tags=["Contact"])

class ContactForm(BaseModel):
    name: str = Field(..., validation_alias=AliasChoices('name', 'ownerName', 'owner_name'))
    email: EmailStr
    phone: str
    message: str | None = Field(default="")
    # Optional fields with aliases to handle both camelCase and snake_case
    hotel_name: str | None = Field(None, validation_alias=AliasChoices('hotel_name', 'hotelName'))
    city: str | None = None
    branches: int | str | None = None
    license_number: str | None = Field(None, validation_alias=AliasChoices('license_number', 'licenseNumber'))

@router.post("")
async def receive_contact(form: ContactForm):
    # For now, just return success
    print(f"Received contact request: {form}")
    return {"status": "success", "message": "Lead received"}
