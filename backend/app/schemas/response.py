from pydantic import BaseModel
from typing import Optional, Any, Generic, TypeVar

T = TypeVar("T")

class BaseResponse(BaseModel):
    success: bool
    message: str
    code: Optional[str] = None

class SuccessResponse(BaseResponse):
    success: bool = True
    data: Optional[Any] = None

class ErrorResponse(BaseResponse):
    success: bool = False
    code: str
