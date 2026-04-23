from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import date

class LeadCreate(BaseModel):
    full_name: str = Field(..., alias="name")
    email: EmailStr
    phone: str # Validate Indian format in logic
    restaurant_name: Optional[str] = Field(None, alias="hotel_name")
    city: Optional[str] = None
    message: Optional[str] = None

    class Config:
        allow_population_by_field_name = True

class FeatureRead(BaseModel):
    id: str
    title: str
    description: Optional[str]
    icon_url: Optional[str]
    display_order: int

class OfferRead(BaseModel):
    id: str
    title: str
    description: Optional[str]
    discount_type: str
    discount_value: float
    coupon_code: Optional[str]
    banner_image_url: Optional[str]
    start_date: date
    end_date: date

class LandingConfigRead(BaseModel):
    site: Dict[str, Any]
    hero: Dict[str, Any]
    stats: Dict[str, Any]
    about: Dict[str, Any]
    features: List[FeatureRead]
    offers: List[OfferRead]

class ModuleRead(BaseModel):
    id: int
    name: str
    description: Optional[str]
    price_paise: int
    icon_url: Optional[str]

class PlanRead(BaseModel):
    id: int
    name: str
    description: Optional[str]
    base_price_paise: int
    billing_cycle: str
    modules: List[ModuleRead]

class PlansResponse(BaseModel):
    plans: List[PlanRead]
    custom_plan: Optional[Dict[str, Any]] = None
