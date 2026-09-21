from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from app.models.application import Application, MatchResult
from app.repositories.base_repository import BaseRepository

class ApplicationRepository(BaseRepository[Application]):
    def __init__(self):
        super().__init__(Application)

    def get_by_job_and_candidate(self, db: Session, job_id: int, candidate_id: int) -> Optional[Application]:
        return db.query(Application).filter(
            Application.job_id == job_id,
            Application.candidate_id == candidate_id
        ).first()

    def get_by_candidate(self, db: Session, candidate_id: int) -> List[Application]:
        return (
            db.query(Application)
            .options(
                joinedload(Application.job),
                joinedload(Application.resume),
                joinedload(Application.match_result)
            )
            .filter(Application.candidate_id == candidate_id)
            .order_by(Application.applied_at.desc())
            .all()
        )

    def get_by_job(self, db: Session, job_id: int) -> List[Application]:
        return (
            db.query(Application)
            .options(
                joinedload(Application.candidate),
                joinedload(Application.resume),
                joinedload(Application.match_result)
            )
            .filter(Application.job_id == job_id)
            .order_by(Application.applied_at.desc())
            .all()
        )

    def save_match_result(self, db: Session, application_id: int, match_data: dict) -> MatchResult:
        result = db.query(MatchResult).filter(MatchResult.application_id == application_id).first()
        if not result:
            result = MatchResult(application_id=application_id, **match_data)
            db.add(result)
        else:
            for key, value in match_data.items():
                if hasattr(result, key):
                    setattr(result, key, value)
        db.commit()
        db.refresh(result)
        return result

application_repo = ApplicationRepository()
