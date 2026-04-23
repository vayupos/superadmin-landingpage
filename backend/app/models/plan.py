from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, Numeric, Table
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

# Junction table for plans and modules
plan_modules = Table(
    "plan_modules",
    Base.metadata,
    Column("plan_id", Integer, ForeignKey("plans.id"), primary_key=True),
    Column("module_id", Integer, ForeignKey("modules.id"), primary_key=True)
)

class Plan(Base):
    __tablename__ = "plans"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    base_price_paise = Column(Integer, default=0) # Monthly price in paise
    billing_cycle = Column(String(50), default="monthly") # monthly, quarterly, yearly
    is_active = Column(Boolean, default=True)
    is_deleted = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    modules = relationship("Module", secondary=plan_modules, back_populates="plans")

class Module(Base):
    __tablename__ = "modules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, unique=True)
    description = Column(Text, nullable=True)
    price_paise = Column(Integer, default=0)
    icon_url = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    is_deleted = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    plans = relationship("Plan", secondary=plan_modules, back_populates="modules")
