from pydantic import BaseModel, EmailStr
from typing import Optional, Literal
from pydantic import UUID4 as UUID
from datetime import datetime

class UserBase(BaseModel):
    id: Optional[str] = None
    email: Optional[EmailStr] = None
    display_name: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    profile_picture: Optional[str] = None
    provider: Literal["microsoft", "google"]


class UserCreate(UserBase):
    provider_id: str


class UserInfo(UserBase):
    pass


class User(BaseModel):
    id: UUID
    email: Optional[EmailStr]
    display_name: Optional[str]
    first_name: Optional[str]
    last_name: Optional[str]
    profile_picture: Optional[str]
    provider: str
    provider_id: str
    role: str
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime]
    last_login: Optional[datetime]

    class Config:
        orm_mode = True  # 👈 allows returning SQLAlchemy objects directly


class UserResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User