from typing import Optional, List
from pydantic import BaseModel, EmailStr
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    profile_image: Optional[str] = None
    role: str = "user"
    preferred_language: str = "en"

class UserCreate(UserBase):
    pass

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    preferred_language: Optional[str] = None
    profile_image: Optional[str] = None

class UserOut(UserBase):
    id: str
    auth_provider: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Auth schemas
class GoogleAuthRequest(BaseModel):
    id_token: Optional[str] = None
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    picture: Optional[str] = None
    google_id: Optional[str] = None

class SendOTPRequest(BaseModel):
    country_code: str = "+91"
    phone: str

class SendOTPResponse(BaseModel):
    message: str
    phone: str
    cooldown_seconds: int = 60
    expires_in_seconds: int = 300
    dev_otp: Optional[str] = None  # helpful for testing

class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class TokenPayload(BaseModel):
    sub: str
    role: str = "user"
    exp: Optional[int] = None
