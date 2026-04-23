from pydantic import BaseModel, EmailStr
from typing import List, Optional, Union
from datetime import datetime

class ClientBase(BaseModel):
    owner_name: str
    mobile: str
    email: str
    hotel_name: Optional[str] = None

    # SaaS specific
    selected_modules: Optional[List[str]] = []
    discount: Optional[str] = None
    selected_plan: Optional[str] = None
    status: Optional[str] = "active"
    is_deleted: Optional[int] = 0

    # Additional fields from the onboarding form
    hotel_door_no: Optional[str] = None
    hotel_street: Optional[str] = None
    hotel_area: Optional[str] = None
    hotel_city: Optional[str] = None
    hotel_district: Optional[str] = None
    hotel_state: Optional[str] = None
    hotel_pincode: Optional[str] = None

    owner_door_no: Optional[str] = None
    owner_street: Optional[str] = None
    owner_area: Optional[str] = None
    owner_city: Optional[str] = None
    owner_district: Optional[str] = None
    owner_state: Optional[str] = None
    owner_pincode: Optional[str] = None

    gst_number: Optional[str] = None
    pan_number: Optional[str] = None
    hotel_license_number: Optional[str] = None
    aadhar_number: Optional[str] = None

class ClientCreate(ClientBase):
    pass

class ClientResponse(ClientBase):
    id: Union[int, str]
    created_at: datetime

    class Config:
        from_attributes = True

class ClientUpdate(BaseModel):
    owner_name: Optional[str] = None
    email: Optional[EmailStr] = None
    mobile: Optional[str] = None
    hotel_name: Optional[str] = None
    selected_modules: Optional[List[str]] = None
    discount: Optional[str] = None
    selected_plan: Optional[str] = None
    status: Optional[str] = None

class OnboardingVerifyRequest(BaseModel):
    email: EmailStr

class OnboardingCompleteRequest(BaseModel):
    email: EmailStr
    hotel_name: str
    hotel_door_no: Optional[str] = None
    hotel_street: Optional[str] = None
    hotel_area: Optional[str] = None
    hotel_city: Optional[str] = None
    hotel_district: Optional[str] = None
    hotel_state: Optional[str] = None
    hotel_pincode: Optional[str] = None
    gst_number: Optional[str] = None
    pan_number: Optional[str] = None
    hotel_license_number: Optional[str] = None
    payment_details: Optional[str] = None # Added for requirements
