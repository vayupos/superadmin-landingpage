from pydantic import BaseModel
from typing import Optional

class EmailTemplateBase(BaseModel):
    name: str
    subject: str
    body: str

class EmailTemplateUpdate(BaseModel):
    subject: str
    body: str

class EmailTemplateResponse(EmailTemplateBase):
    id: int

    class Config:
        from_attributes = True

class EmailSendRequest(BaseModel):
    email: str
    subject: str
    message: str
