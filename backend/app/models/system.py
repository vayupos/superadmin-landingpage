from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, JSON, Numeric
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from ..database import Base

class OnboardingToken(Base):
    __tablename__ = "onboarding_tokens"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False)
    plan_id = Column(Integer, ForeignKey("plans.id"), nullable=False)
    selected_modules = Column(JSON, nullable=True)
    billing_cycle = Column(String(50), nullable=False) # monthly, quarterly, yearly
    discount_percentage = Column(Numeric(5, 2), default=0.0)
    total_amount_paise = Column(Integer, nullable=False)
    token = Column(String(255), unique=True, index=True, nullable=False)
    status = Column(String(50), default="pending") # pending, opened, completed, expired
    expires_at = Column(DateTime, nullable=False)
    opened_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    created_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class PlatformSetting(Base):
    __tablename__ = "platform_settings"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    key = Column(String(255), unique=True, index=True, nullable=False)
    value = Column(Text, nullable=True)
    value_type = Column(String(50), default="string") # string, number, boolean, json, image_url
    category = Column(String(100), nullable=False) # company, hero, about, stats, footer
    updated_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class LandingFeature(Base):
    __tablename__ = "landing_features"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    icon_url = Column(String(255), nullable=True)
    display_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    is_deleted = Column(Boolean, default=False)
    created_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    updated_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Offer(Base):
    __tablename__ = "offers"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    discount_type = Column(String(50)) # percentage, flat
    discount_value = Column(Numeric(10, 2))
    coupon_code = Column(String(100), unique=True, index=True)
    banner_image_url = Column(String(255), nullable=True)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    max_uses = Column(Integer, nullable=True)
    current_uses = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    is_deleted = Column(Boolean, default=False)
    created_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    updated_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class CommunicationLog(Base):
    __tablename__ = "communication_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    entity_type = Column(String(50), nullable=False) # lead, customer
    entity_id = Column(Integer, nullable=False) # ID of lead or client
    admin_id = Column(Integer, ForeignKey("admins.id"), nullable=False)
    comm_type = Column(String(50)) # call, email, whatsapp, note, meeting
    subject = Column(String(255))
    content = Column(Text)
    outcome = Column(Text)
    follow_up_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    lead = relationship("Lead", primaryjoin="and_(CommunicationLog.entity_id==Lead.id, CommunicationLog.entity_type=='lead')", back_populates="communication_logs", foreign_keys=[entity_id], remote_side="Lead.id", overlaps="communication_logs")

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    actor_type = Column(String(50)) # admin, system, customer
    actor_id = Column(String(36))
    actor_name = Column(String(255))
    action = Column(String(255)) # lead.created, lead.status_changed, etc.
    entity_type = Column(String(50))
    entity_id = Column(String(36))
    details = Column(JSON) # before/after values
    ip_address = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    admin_id = Column(Integer, ForeignKey("admins.id"), nullable=False)
    type = Column(String(100)) # new_lead, payment_received, document_uploaded, etc.
    title = Column(String(255))
    message = Column(Text)
    entity_type = Column(String(50))
    entity_id = Column(String(36))
    is_read = Column(Boolean, default=False)
    read_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    admin = relationship("Admin", back_populates="notifications")

class RecycleBin(Base):
    __tablename__ = "recycle_bin"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    entity_type = Column(String(100))
    entity_id = Column(String(36))
    entity_data = Column(JSON) # full snapshot
    deleted_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    deleted_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime) # deleted_at + 30 days
    restored = Column(Boolean, default=False)
    restored_by = Column(Integer, ForeignKey("admins.id"), nullable=True)
    restored_at = Column(DateTime, nullable=True)
