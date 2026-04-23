from pydantic import BaseModel, EmailStr, Field, AliasChoices
from typing import Optional

class LeadBase(BaseModel):
    name: str = Field(..., validation_alias=AliasChoices('name', 'ownerName', 'owner_name'))
    email: EmailStr
    phone: str
    message: Optional[str] = None
    status: Optional[str] = "new"

class LeadCreate(LeadBase):
    hotel_name: Optional[str] = Field(None, validation_alias=AliasChoices('hotel_name', 'hotelName'))
    city: Optional[str] = None
    branches: Optional[int | str] = None
    license_number: Optional[str] = Field(None, validation_alias=AliasChoices('license_number', 'licenseNumber'))

# Test data similar to landing page payload
data = {
    "ownerName": "Test User",
    "email": "test@test.com",
    "phone": "1234",
    "name": "Test User" # Home.jsx sends both
}

try:
    lead = LeadCreate(**data)
    print("Success")
    print(lead.model_dump())
except Exception as e:
    print(f"Error: {e}")
