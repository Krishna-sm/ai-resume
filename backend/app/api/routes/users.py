from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_active_user
from app.models.user import User
from app.repositories.user_repository import user_repo
from app.schemas.user import UserDetailResponse, ProfileUpdate, ProfileResponse
from app.schemas.common import StandardResponse

router = APIRouter(prefix="/users", tags=["Users & Profiles"])

@router.get("/me", response_model=StandardResponse[UserDetailResponse])
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    profile = user_repo.get_profile(db, current_user.id)
    profile_data = ProfileResponse.model_validate(profile) if profile else None
    
    user_detail = UserDetailResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        is_active=current_user.is_active,
        created_at=current_user.created_at,
        profile=profile_data
    )

    return StandardResponse(success=True, data=user_detail)

@router.patch("/me/profile", response_model=StandardResponse[ProfileResponse])
def update_my_profile(
    profile_in: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    profile = user_repo.create_or_update_profile(
        db,
        user_id=current_user.id,
        profile_data=profile_in.model_dump(exclude_unset=True)
    )
    return StandardResponse(
        success=True,
        message="Profile updated successfully",
        data=ProfileResponse.model_validate(profile)
    )
