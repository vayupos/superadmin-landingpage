from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False) # Existing column
    email = Column(String(255), nullable=False, index=True)
    phone = Column(String(50), nullable=False, index=True)
    hotel_name = Column(String(255), nullable=True) # Existing column
    city = Column(String(100), nullable=True)
    branches = Column(Integer, default=0)
    message = Column(Text, nullable=True)
    status = Column(String(50), default="new")
    selected_plan = Column(String(100), nullable=True)
    
    # New columns added via migration
    source = Column(String(100), default="website_contact_form")
    is_duplicate_flagged = Column(Boolean, default=False)
    is_deleted = Column(Boolean, default=False)
    assigned_admin_id = Column(Integer, ForeignKey("admins.id"), nullable=True)
    rejection_reason = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    assigned_admin = relationship("Admin", back_populates="leads")
    communication_logs = relationship(
        "CommunicationLog",
        primaryjoin="and_(Lead.id==CommunicationLog.entity_id, CommunicationLog.entity_type=='lead')",
        foreign_keys="CommunicationLog.entity_id",
        back_populates="lead",
        overlaps="lead"
    )
