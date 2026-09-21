from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User
from app.models.profile import CandidateProfile
from app.repositories.user_repository import user_repo
from app.schemas.auth import UserRegister, UserLogin, AuthResponseData, UserResponse
from app.schemas.common import StandardResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=StandardResponse[AuthResponseData], status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserRegister, db: Session = Depends(get_db)):
    existing_user = user_repo.get_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )
    
    role = user_in.role if user_in.role in ["candidate", "recruiter", "admin"] else "candidate"
    new_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=role,
        is_active=True
    )
    user = user_repo.create(db, new_user)

    # Initialize profile if candidate
    if role == "candidate":
        user_repo.create_or_update_profile(db, user.id, {"experience_years": 0.0})

    access_token = create_access_token(subject=user.id, role=user.role)
    
    return StandardResponse(
        success=True,
        message="Account registered successfully",
        data=AuthResponseData(
            user=UserResponse.model_validate(user),
            access_token=access_token,
            token_type="bearer"
        )
    )

@router.post("/login", response_model=StandardResponse[AuthResponseData])
def login_user(login_in: UserLogin, db: Session = Depends(get_db)):
    user = user_repo.get_by_email(db, email=login_in.email)
    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User account is deactivated"
        )
    
    access_token = create_access_token(subject=user.id, role=user.role)

    return StandardResponse(
        success=True,
        message="Login successful",
        data=AuthResponseData(
            user=UserResponse.model_validate(user),
            access_token=access_token,
            token_type="bearer"
        )
    )
