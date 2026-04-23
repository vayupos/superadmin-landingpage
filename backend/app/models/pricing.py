from sqlalchemy import Column, Integer, String, Float, Boolean, JSON
from ..database import Base

class PricingModule(Base):
    __tablename__ = "pricing_modules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True)
    price = Column(Float, default=0.0)
    is_base = Column(Boolean, default=False)

class PricingBundle(Base):
    __tablename__ = "pricing_bundles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True)
    modules = Column(JSON, nullable=False) # List of module IDs or names
    total_price = Column(Float, default=0.0)
    discount = Column(Float, default=0.0)
    final_price = Column(Float, default=0.0)

class PricingFeature(Base):
    __tablename__ = "landing_pricing_features"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String(255), nullable=False)
    is_highlight = Column(Boolean, default=False)
