from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


# Base schema for User
class UserBase(BaseModel):
    email: EmailStr
    name: str


# Schema for creating a user (registration)
class UserCreate(UserBase):
    password: str


# Schema for user login
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Schema for user response (excludes password)
class UserResponse(UserBase):
    id: int
    is_admin: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


# Schema for admin viewing users with stats
class UserWithStats(UserResponse):
    total_workouts: int = 0
    total_attendance: int = 0
    total_plans: int = 0


# Token schema
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# Token data (payload)
class TokenData(BaseModel):
    user_id: Optional[int] = None
