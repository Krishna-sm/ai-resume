from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class ContactInfoSchema(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None

class ParsedDataResponse(BaseModel):
    contact_info: Dict[str, Any]
    extracted_skills: List[str]
    extracted_education: List[Dict[str, Any]]
    extracted_experience: List[Dict[str, Any]]
    estimated_experience_years: Optional[float] = 0.0
    parsed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ResumeResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    file_size: int
    mime_type: str
    status: str
    uploaded_at: datetime
    parsed_data: Optional[ParsedDataResponse] = None

    class Config:
        from_attributes = True
