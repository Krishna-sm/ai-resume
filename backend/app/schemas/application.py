from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from app.schemas.job import JobResponse
from app.schemas.auth import UserResponse
from app.schemas.resume import ResumeResponse

class ApplicationCreate(BaseModel):
    job_id: int
    resume_id: Optional[int] = None
    cover_note: Optional[str] = None

class ApplicationStatusUpdate(BaseModel):
    status: str  # "applied", "under_review", "shortlisted", "rejected", "hired"
    recruiter_notes: Optional[str] = None

class MatchResultSchema(BaseModel):
    id: int
    overall_match_score: float
    skill_score: float
    experience_score: float
    semantic_score: float
    matched_skills: List[Dict[str, Any]] = []
    missing_skills: List[Dict[str, Any]] = []
    explanation: Optional[str] = None
    calculated_at: datetime

    class Config:
        from_attributes = True

class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    candidate_id: int
    resume_id: Optional[int] = None
    status: str
    cover_note: Optional[str] = None
    recruiter_notes: Optional[str] = None
    applied_at: datetime
    updated_at: datetime
    job: Optional[JobResponse] = None
    candidate: Optional[UserResponse] = None
    resume: Optional[ResumeResponse] = None
    match_result: Optional[MatchResultSchema] = None

    class Config:
        from_attributes = True
