from pydantic import BaseModel, EmailStr, Field, AliasChoices
from datetime import datetime
from typing import Optional

class LeadBase(BaseModel):
    name: str = Field(..., validation_alias=AliasChoices('name', 'ownerName', 'owner_name'))
    email: EmailStr
    phone: str
    hotel_name: Optional[str] = Field(None, validation_alias=AliasChoices('hotel_name', 'hotelName'))
    license_number: Optional[str] = Field(None, validation_alias=AliasChoices('license_number', 'licenseNumber'))
    city: Optional[str] = None
    branches: Optional[int] = 0
    message: Optional[str] = None
    status: str = "new"
    selected_plan: Optional[str] = Field(None, validation_alias=AliasChoices('selected_plan', 'plan'))

class LeadCreate(LeadBase):
    pass

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    hotel_name: Optional[str] = None
    status: Optional[str] = None

class LeadResponse(LeadBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
