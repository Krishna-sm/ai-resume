from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from app.models.resume import Resume, ResumeParsedData
from app.repositories.base_repository import BaseRepository

class ResumeRepository(BaseRepository[Resume]):
    def __init__(self):
        super().__init__(Resume)

    def get_by_user(self, db: Session, user_id: int) -> List[Resume]:
        return (
            db.query(Resume)
            .options(joinedload(Resume.parsed_data))
            .filter(Resume.user_id == user_id)
            .order_by(Resume.uploaded_at.desc())
            .all()
        )

    def get_latest_by_user(self, db: Session, user_id: int) -> Optional[Resume]:
        return (
            db.query(Resume)
            .options(joinedload(Resume.parsed_data))
            .filter(Resume.user_id == user_id, Resume.status == "processed")
            .order_by(Resume.uploaded_at.desc())
            .first()
        )

    def get_with_parsed_data(self, db: Session, resume_id: int) -> Optional[Resume]:
        return (
            db.query(Resume)
            .options(joinedload(Resume.parsed_data))
            .filter(Resume.id == resume_id)
            .first()
        )

    def save_parsed_data(self, db: Session, resume_id: int, data: dict) -> ResumeParsedData:
        parsed = db.query(ResumeParsedData).filter(ResumeParsedData.resume_id == resume_id).first()
        valid_fields = {"raw_text", "extracted_skills", "extracted_education", "extracted_experience", "contact_info"}
        filtered_data = {k: v for k, v in data.items() if k in valid_fields}
        
        if not parsed:
            parsed = ResumeParsedData(resume_id=resume_id, **filtered_data)
            db.add(parsed)
        else:
            for key, value in filtered_data.items():
                setattr(parsed, key, value)
        db.commit()
        db.refresh(parsed)
        return parsed

resume_repo = ResumeRepository()
