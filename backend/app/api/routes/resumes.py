import os
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.api.deps import get_current_active_user, require_role
from app.models.user import User
from app.models.resume import Resume
from app.repositories.resume_repository import resume_repo
from app.repositories.user_repository import user_repo
from app.services.resume_parser import resume_parser
from app.schemas.resume import ResumeResponse
from app.schemas.common import StandardResponse

router = APIRouter(prefix="/resumes", tags=["Resumes & NLP Parsing"])

@router.post("", response_model=StandardResponse[ResumeResponse], status_code=status.HTTP_201_CREATED)
async def upload_and_parse_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    # 1. Validate file extension and MIME type
    filename = file.filename or "resume.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF resume documents (.pdf) are supported"
        )
    
    # 2. Read content & validate size
    content = await file.read()
    file_size = len(content)
    if file_size > settings.MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_BYTES // (1024*1024)}MB"
        )
    
    # 3. Save PDF file safely to disk
    unique_filename = f"{current_user.id}_{uuid.uuid4().hex[:8]}_{filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    with open(file_path, "wb") as f:
        f.write(content)

    # 4. Save initial Resume entity
    resume = Resume(
        user_id=current_user.id,
        filename=filename,
        file_path=file_path,
        file_size=file_size,
        mime_type="application/pdf",
        status="processing"
    )
    resume = resume_repo.create(db, resume)

    # 5. Run NLP Parsing Pipeline
    try:
        parsed_result = resume_parser.parse_file(file_path)
        
        # Save structured parsed data
        resume_repo.save_parsed_data(db, resume_id=resume.id, data=parsed_result)
        
        # Update resume status
        resume.status = "processed"
        db.commit()
        db.refresh(resume)

        # Sync profile with detected experience and headline if available
        if parsed_result.get("estimated_experience_years"):
            user_repo.create_or_update_profile(
                db,
                user_id=current_user.id,
                profile_data={"experience_years": parsed_result["estimated_experience_years"]}
            )

    except Exception as e:
        resume.status = "failed"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error extracting text from resume: {str(e)}"
        )

    # Re-fetch with joined parsed data
    full_resume = resume_repo.get_with_parsed_data(db, resume.id)
    return StandardResponse(
        success=True,
        message="Resume uploaded and parsed successfully",
        data=ResumeResponse.model_validate(full_resume)
    )

@router.get("/me", response_model=StandardResponse[List[ResumeResponse]])
def get_my_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    resumes = resume_repo.get_by_user(db, current_user.id)
    return StandardResponse(
        success=True,
        data=[ResumeResponse.model_validate(r) for r in resumes]
    )

from fastapi.responses import FileResponse

@router.get("/{resume_id}", response_model=StandardResponse[ResumeResponse])
def get_resume_by_id(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    resume = resume_repo.get_with_parsed_data(db, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # Ensure candidate owns the resume or user is recruiter/admin
    if current_user.role == "candidate" and resume.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    return StandardResponse(
        success=True,
        data=ResumeResponse.model_validate(resume)
    )

@router.get("/{resume_id}/download")
def download_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    resume = resume_repo.get(db, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    if current_user.role == "candidate" and resume.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    if not os.path.exists(resume.file_path):
        raise HTTPException(status_code=404, detail="Resume file not found on disk")

    return FileResponse(
        path=resume.file_path,
        filename=resume.filename,
        media_type="application/pdf"
    )

@router.delete("/{resume_id}", response_model=StandardResponse[dict])
def delete_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    resume = resume_repo.get(db, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    if resume.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    # Attempt to remove file from disk
    if os.path.exists(resume.file_path):
        try:
            os.remove(resume.file_path)
        except OSError:
            pass

    resume_repo.delete(db, resume.id)

    return StandardResponse(
        success=True,
        message="Resume deleted successfully",
        data={"id": resume_id}
    )

