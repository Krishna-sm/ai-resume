from typing import List, Optional, Tuple
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from app.models.job import Job, JobSkill
from app.repositories.base_repository import BaseRepository

class JobRepository(BaseRepository[Job]):
    def __init__(self):
        super().__init__(Job)

    def get_with_skills(self, db: Session, job_id: int) -> Optional[Job]:
        return (
            db.query(Job)
            .options(joinedload(Job.skills))
            .filter(Job.id == job_id)
            .first()
        )

    def search_jobs(
        self,
        db: Session,
        search: Optional[str] = None,
        location: Optional[str] = None,
        employment_type: Optional[str] = None,
        status: Optional[str] = "active",
        skill: Optional[str] = None,
        recruiter_id: Optional[int] = None,
        skip: int = 0,
        limit: int = 20
    ) -> Tuple[List[Job], int]:
        query = db.query(Job).options(joinedload(Job.skills))

        if recruiter_id:
            query = query.filter(Job.recruiter_id == recruiter_id)
        elif status:
            query = query.filter(Job.status == status)

        if search:
            search_pattern = f"%{search}%"
            query = query.filter(
                or_(
                    Job.title.ilike(search_pattern),
                    Job.company.ilike(search_pattern),
                    Job.description.ilike(search_pattern)
                )
            )

        if location and location.lower() != "all":
            query = query.filter(Job.location.ilike(f"%{location}%"))

        if employment_type and employment_type.lower() != "all":
            query = query.filter(Job.employment_type == employment_type)

        if skill:
            query = query.join(Job.skills).filter(JobSkill.skill_name.ilike(f"%{skill}%"))

        total = query.distinct().count()
        items = query.order_by(Job.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    def replace_skills(self, db: Session, job_id: int, required_skills: List[str], preferred_skills: List[str]):
        # Delete old skills
        db.query(JobSkill).filter(JobSkill.job_id == job_id).delete()
        
        # Insert new skills
        for skill in required_skills:
            if skill.strip():
                db.add(JobSkill(job_id=job_id, skill_name=skill.strip(), is_required=True, weight=1.0))
        for skill in preferred_skills:
            if skill.strip():
                db.add(JobSkill(job_id=job_id, skill_name=skill.strip(), is_required=False, weight=0.5))
        db.commit()

job_repo = JobRepository()
