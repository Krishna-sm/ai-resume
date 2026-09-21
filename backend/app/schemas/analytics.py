from typing import Dict, List, Any
from pydantic import BaseModel

class StatusCount(BaseModel):
    status: str
    count: int

class RecruiterAnalyticsResponse(BaseModel):
    total_jobs: int
    active_jobs: int
    total_applications: int
    shortlisted_count: int
    hired_count: int
    average_match_score: float
    applications_by_status: List[StatusCount]
    top_demanded_skills: List[Dict[str, Any]]

class CandidateAnalyticsResponse(BaseModel):
    profile_completeness: int
    total_applications: int
    under_review_count: int
    shortlisted_count: int
    average_match_score: float
    top_detected_skills: List[str]
    applications_by_status: List[StatusCount]
