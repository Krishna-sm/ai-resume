from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class SkillMatchItem(BaseModel):
    name: str
    category: str
    is_required: bool

class MissingSkillItem(BaseModel):
    name: str
    category: str
    is_required: bool
    impact: str  # "high" (required) or "moderate" (preferred)

class ExperienceCompatibility(BaseModel):
    required_years: float
    detected_years: float
    status: str
    is_compatible: bool

class ScoreBreakdown(BaseModel):
    skill_score: float
    experience_score: float
    semantic_cosine_score: float

class MatchBreakdownResponse(BaseModel):
    job_id: int
    job_title: str
    company: str
    overall_match_score: float
    score_breakdown: ScoreBreakdown
    matched_skills: List[SkillMatchItem]
    missing_skills: List[MissingSkillItem]
    experience_compatibility: ExperienceCompatibility
    explanation: str
