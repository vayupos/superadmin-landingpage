from sqlalchemy import Column, Integer, String, Text
from ..database import Base

class EmailTemplate(Base):
    __tablename__ = "email_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True, nullable=False)
    subject = Column(String(255), nullable=False)
    body = Column(Text, nullable=False)
