from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    owner_name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    mobile = Column(String(50), nullable=False)
    hotel_name = Column(String(255), nullable=True)
    
    # Address Info
    hotel_door_no = Column(String(100), nullable=True)
    hotel_street = Column(String(255), nullable=True)
    hotel_area = Column(String(255), nullable=True)
    hotel_city = Column(String(100), nullable=True)
    hotel_district = Column(String(100), nullable=True)
    hotel_state = Column(String(100), nullable=True)
    hotel_pincode = Column(String(20), nullable=True)
    
    owner_door_no = Column(String(100), nullable=True)
    owner_street = Column(String(255), nullable=True)
    owner_area = Column(String(255), nullable=True)
    owner_city = Column(String(100), nullable=True)
    owner_district = Column(String(100), nullable=True)
    owner_state = Column(String(100), nullable=True)
    owner_pincode = Column(String(20), nullable=True)

    gst_number = Column(String(50), nullable=True)
    pan_number = Column(String(50), nullable=True)
    hotel_license_number = Column(String(100), nullable=True)
    extra_license = Column(String(100), nullable=True)
    aadhar_number = Column(String(50), nullable=True)

    # SaaS specific
    selected_modules = Column(JSON, nullable=True)
    discount = Column(String(100), nullable=True)
    selected_plan = Column(String(100), nullable=True)
    status = Column(String(50), default="active")
    is_deleted = Column(Integer, default=0)
    
    # Added via migration
    org_code = Column(String(50), unique=True, index=True)
    plan_id = Column(Integer, ForeignKey("plans.id"), nullable=True)
    is_verified = Column(Boolean, default=False)
    verified_at = Column(DateTime, nullable=True)
    verified_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    documents = Column(JSON, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    users = relationship("User", back_populates="client")
    plan = relationship("Plan")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=True)
    phone_number = Column(String(20), nullable=True)
    role = Column(String(17), default="owner")
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)

    # Relationships
    client = relationship("Client", back_populates="users")
