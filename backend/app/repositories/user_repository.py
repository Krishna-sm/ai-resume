from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.profile import CandidateProfile
from app.repositories.base_repository import BaseRepository

class UserRepository(BaseRepository[User]):
    def __init__(self):
        super().__init__(User)

    def get_by_email(self, db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()

    def get_profile(self, db: Session, user_id: int) -> Optional[CandidateProfile]:
        return db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()

    def create_or_update_profile(self, db: Session, user_id: int, profile_data: dict) -> CandidateProfile:
        profile = self.get_profile(db, user_id)
        if not profile:
            profile = CandidateProfile(user_id=user_id, **profile_data)
            db.add(profile)
        else:
            for key, value in profile_data.items():
                if hasattr(profile, key) and value is not None:
                    setattr(profile, key, value)
        db.commit()
        db.refresh(profile)
        return profile

user_repo = UserRepository()
