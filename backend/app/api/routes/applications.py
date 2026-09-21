from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_active_user, require_role
from app.models.user import User
from app.models.application import Application
from app.repositories.application_repository import application_repo
from app.repositories.job_repository import job_repo
from app.repositories.resume_repository import resume_repo
from app.repositories.user_repository import user_repo
from app.services.matching_service import matching_service
from app.schemas.application import ApplicationCreate, ApplicationStatusUpdate, ApplicationResponse
from app.schemas.common import StandardResponse

router = APIRouter(prefix="/applications", tags=["Applications"])

@router.post("", response_model=StandardResponse[ApplicationResponse], status_code=status.HTTP_201_CREATED)
def apply_for_job(
    app_in: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    # 1. Verify job exists and is active
    job = job_repo.get_with_skills(db, app_in.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.status != "active":
        raise HTTPException(status_code=400, detail="This job is no longer accepting applications")

    # 2. Prevent duplicate application
    existing = application_repo.get_by_job_and_candidate(db, job_id=app_in.job_id, candidate_id=current_user.id)
    if existing:
        raise HTTPException(status_code=400, detail="You have already applied for this position")

    # 3. Resolve resume
    resume = None
    if app_in.resume_id:
        resume = resume_repo.get_with_parsed_data(db, app_in.resume_id)
    if not resume:
        resume = resume_repo.get_latest_by_user(db, current_user.id)

    # 4. Create Application entity
    application = Application(
        job_id=app_in.job_id,
        candidate_id=current_user.id,
        resume_id=resume.id if resume else None,
        cover_note=app_in.cover_note,
        status="applied"
    )
    application = application_repo.create(db, application)

    # 5. Calculate and store initial Match Result snapshot
    profile = user_repo.get_profile(db, current_user.id)
    candidate_skills = resume.parsed_data.extracted_skills if (resume and resume.parsed_data) else []
    candidate_exp = profile.experience_years if profile else 0.0
    raw_text = resume.parsed_data.raw_text if (resume and resume.parsed_data) else ""

    req_skills = [s.skill_name for s in job.skills if s.is_required]
    pref_skills = [s.skill_name for s in job.skills if not s.is_required]

    match_res = matching_service.calculate_match(
        candidate_skills=candidate_skills,
        candidate_experience_years=candidate_exp,
        candidate_raw_text=raw_text,
        job_required_skills=req_skills,
        job_preferred_skills=pref_skills,
        job_min_experience_years=job.min_experience_years,
        job_description=job.description,
        job_id=job.id,
        job_title=job.title,
        company=job.company
    )

    application_repo.save_match_result(
        db,
        application_id=application.id,
        match_data={
            "overall_match_score": match_res["overall_match_score"],
            "skill_score": match_res["score_breakdown"]["skill_score"],
            "experience_score": match_res["score_breakdown"]["experience_score"],
            "semantic_score": match_res["score_breakdown"]["semantic_cosine_score"],
            "matched_skills": match_res["matched_skills"],
            "missing_skills": match_res["missing_skills"],
            "explanation": match_res["explanation"]
        }
    )

    db.refresh(application)
    return StandardResponse(
        success=True,
        message="Application submitted successfully",
        data=ApplicationResponse.model_validate(application)
    )

@router.get("/me", response_model=StandardResponse[List[ApplicationResponse]])
def get_my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    apps = application_repo.get_by_candidate(db, current_user.id)
    return StandardResponse(
        success=True,
        data=[ApplicationResponse.model_validate(a) for a in apps]
    )

@router.get("/job/{job_id}", response_model=StandardResponse[List[ApplicationResponse]])
def get_applications_for_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = job_repo.get(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.recruiter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view applicants for this job")

    apps = application_repo.get_by_job(db, job_id)
    
    # Sort applicants by match score descending
    apps.sort(
        key=lambda a: a.match_result.overall_match_score if a.match_result else 0.0,
        reverse=True
    )

    return StandardResponse(
        success=True,
        data=[ApplicationResponse.model_validate(a) for a in apps]
    )

@router.patch("/{application_id}/status", response_model=StandardResponse[ApplicationResponse])
def update_application_status(
    application_id: int,
    status_in: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    application = application_repo.get(db, application_id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    job = job_repo.get(db, application.job_id)
    if job.recruiter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this application")

    valid_statuses = ["applied", "under_review", "shortlisted", "rejected", "hired", "withdrawn"]
    if status_in.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    application.status = status_in.status
    if status_in.recruiter_notes is not None:
        application.recruiter_notes = status_in.recruiter_notes

    application_repo.update(db, application)
    return StandardResponse(
        success=True,
        message="Application status updated",
        data=ApplicationResponse.model_validate(application)
    )
