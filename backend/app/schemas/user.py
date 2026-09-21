from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.schemas.auth import UserResponse

class ProfileBase(BaseModel):
    phone: Optional[str] = None
    location: Optional[str] = None
    headline: Optional[str] = None
    summary: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    experience_years: float = 0.0
    education_level: Optional[str] = None

class ProfileUpdate(ProfileBase):
    pass

class ProfileResponse(ProfileBase):
    id: int
    user_id: int
    updated_at: datetime

    class Config:
        from_attributes = True

class UserDetailResponse(UserResponse):
    profile: Optional[ProfileResponse] = None
