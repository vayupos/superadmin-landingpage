from pydantic import BaseModel
from typing import List, Optional

class PricingModuleBase(BaseModel):
    name: str
    price: float
    is_base: bool = False

class PricingModuleCreate(PricingModuleBase):
    pass

class PricingModuleResponse(PricingModuleBase):
    id: int

    class Config:
        from_attributes = True

class PricingBundleBase(BaseModel):
    name: str
    modules: List[str]
    total_price: float
    discount: float = 0.0
    final_price: float

class PricingBundleCreate(PricingBundleBase):
    pass

class PricingBundleResponse(PricingBundleBase):
    id: int

    class Config:
        from_attributes = True

class PricingFeatureBase(BaseModel):
    text: str
    is_highlight: bool = False

class PricingFeatureCreate(PricingFeatureBase):
    pass

class PricingFeatureResponse(PricingFeatureBase):
    id: int

    class Config:
        from_attributes = True
