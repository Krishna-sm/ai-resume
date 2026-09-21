from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class JobSkillSchema(BaseModel):
    skill_name: str
    is_required: bool = True
    weight: float = 1.0

    class Config:
        from_attributes = True

class JobCreate(BaseModel):
    title: str = Field(..., min_length=2)
    company: str = Field(..., min_length=2)
    description: str = Field(..., min_length=10)
    location: str = "Remote"
    employment_type: str = "Full-time"
    salary_range: Optional[str] = None
    min_experience_years: float = 0.0
    max_experience_years: Optional[float] = None
    education_required: Optional[str] = None
    required_skills: List[str] = []
    preferred_skills: List[str] = []
    status: str = "active"

class JobUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    salary_range: Optional[str] = None
    min_experience_years: Optional[float] = None
    max_experience_years: Optional[float] = None
    education_required: Optional[str] = None
    required_skills: Optional[List[str]] = None
    preferred_skills: Optional[List[str]] = None
    status: Optional[str] = None

class JobResponse(BaseModel):
    id: int
    recruiter_id: int
    title: str
    company: str
    description: str
    location: str
    employment_type: str
    salary_range: Optional[str] = None
    min_experience_years: float
    max_experience_years: Optional[float] = None
    education_required: Optional[str] = None
    status: str
    skills: List[JobSkillSchema] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
