from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    recruiter_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False, index=True)
    company = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    location = Column(String(255), default="Remote", nullable=False, index=True)
    employment_type = Column(String(100), default="Full-time", nullable=False)  # "Full-time", "Part-time", "Remote", "Internship"
    salary_range = Column(String(100), nullable=True)
    min_experience_years = Column(Float, default=0.0, nullable=False)
    max_experience_years = Column(Float, nullable=True)
    education_required = Column(String(255), nullable=True)
    status = Column(String(50), default="active", nullable=False, index=True)  # "draft", "active", "closed"
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    recruiter = relationship("User", back_populates="jobs")
    skills = relationship("JobSkill", back_populates="job", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")

class JobSkill(Base):
    __tablename__ = "job_skills"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_name = Column(String(100), nullable=False, index=True)
    is_required = Column(Boolean, default=True, nullable=False)
    weight = Column(Float, default=1.0, nullable=False)

    job = relationship("Job", back_populates="skills")
