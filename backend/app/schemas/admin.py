from pydantic import BaseModel, EmailStr
from typing import Optional, List

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class AdminTokenPayload(BaseModel):
    sub: str
    email: str
    role: str
    name: str
    exp: int

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class LeadUpdateStatus(BaseModel):
    status: str
    rejection_reason: Optional[str] = None

class LeadAssign(BaseModel):
    admin_id: int

class CommunicationLogCreate(BaseModel):
    comm_type: str
    subject: str
    content: str
    outcome: Optional[str] = None
    follow_up_date: Optional[str] = None # ISO format
