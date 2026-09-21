from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_active_user, require_role
from app.models.user import User
from app.models.job import Job
from app.repositories.job_repository import job_repo
from app.repositories.resume_repository import resume_repo
from app.repositories.user_repository import user_repo
from app.services.matching_service import matching_service
from app.schemas.job import JobCreate, JobUpdate, JobResponse
from app.schemas.matching import MatchBreakdownResponse
from app.schemas.common import StandardResponse, PaginatedData

router = APIRouter(prefix="/jobs", tags=["Jobs & Openings"])

@router.get("", response_model=StandardResponse[PaginatedData[JobResponse]])
def list_jobs(
    search: Optional[str] = None,
    location: Optional[str] = None,
    employment_type: Optional[str] = None,
    status: Optional[str] = "active",
    skill: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    skip = (page - 1) * limit
    jobs, total = job_repo.search_jobs(
        db,
        search=search,
        location=location,
        employment_type=employment_type,
        status=status,
        skill=skill,
        skip=skip,
        limit=limit
    )

    total_pages = (total + limit - 1) // limit if total > 0 else 1

    return StandardResponse(
        success=True,
        data=PaginatedData[JobResponse](
            items=[JobResponse.model_validate(j) for j in jobs],
            total=total,
            page=page,
            limit=limit,
            total_pages=total_pages
        )
    )

@router.get("/my-posted", response_model=StandardResponse[List[JobResponse]])
def get_recruiter_posted_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    jobs, _ = job_repo.search_jobs(db, recruiter_id=current_user.id, status=None, limit=100)
    return StandardResponse(
        success=True,
        data=[JobResponse.model_validate(j) for j in jobs]
    )

@router.get("/{job_id}", response_model=StandardResponse[JobResponse])
def get_job_by_id(job_id: int, db: Session = Depends(get_db)):
    job = job_repo.get_with_skills(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job opening not found")
    return StandardResponse(success=True, data=JobResponse.model_validate(job))

@router.post("", response_model=StandardResponse[JobResponse], status_code=status.HTTP_201_CREATED)
def create_job(
    job_in: JobCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    new_job = Job(
        recruiter_id=current_user.id,
        title=job_in.title,
        company=job_in.company,
        description=job_in.description,
        location=job_in.location,
        employment_type=job_in.employment_type,
        salary_range=job_in.salary_range,
        min_experience_years=job_in.min_experience_years,
        max_experience_years=job_in.max_experience_years,
        education_required=job_in.education_required,
        status=job_in.status
    )
    job = job_repo.create(db, new_job)
    
    # Attach skills
    job_repo.replace_skills(
        db,
        job_id=job.id,
        required_skills=job_in.required_skills,
        preferred_skills=job_in.preferred_skills
    )

    full_job = job_repo.get_with_skills(db, job.id)
    return StandardResponse(
        success=True,
        message="Job posted successfully",
        data=JobResponse.model_validate(full_job)
    )

@router.patch("/{job_id}", response_model=StandardResponse[JobResponse])
def update_job(
    job_id: int,
    job_in: JobUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = job_repo.get_with_skills(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.recruiter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to edit this job")

    update_data = job_in.model_dump(exclude_unset=True, exclude={"required_skills", "preferred_skills"})
    for field, value in update_data.items():
        setattr(job, field, value)

    if job_in.required_skills is not None or job_in.preferred_skills is not None:
        req = job_in.required_skills if job_in.required_skills is not None else [s.skill_name for s in job.skills if s.is_required]
        pref = job_in.preferred_skills if job_in.preferred_skills is not None else [s.skill_name for s in job.skills if not s.is_required]
        job_repo.replace_skills(db, job_id=job.id, required_skills=req, preferred_skills=pref)

    job_repo.update(db, job)
    full_job = job_repo.get_with_skills(db, job.id)
    return StandardResponse(success=True, message="Job updated successfully", data=JobResponse.model_validate(full_job))

@router.delete("/{job_id}", response_model=StandardResponse[dict])
def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    job = job_repo.get(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.recruiter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this job")
    
    job_repo.delete(db, job_id)
    return StandardResponse(success=True, message="Job deleted successfully")

@router.get("/{job_id}/match", response_model=StandardResponse[MatchBreakdownResponse])
def get_job_match_breakdown(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    job = job_repo.get_with_skills(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    resume = resume_repo.get_latest_by_user(db, current_user.id)
    profile = user_repo.get_profile(db, current_user.id)

    candidate_skills = []
    candidate_exp = profile.experience_years if profile else 0.0
    raw_text = ""

    if resume and resume.parsed_data:
        candidate_skills = resume.parsed_data.extracted_skills or []
        if resume.parsed_data.estimated_experience_years:
            candidate_exp = max(candidate_exp, resume.parsed_data.estimated_experience_years)
        raw_text = resume.parsed_data.raw_text or ""

    req_skills = [s.skill_name for s in job.skills if s.is_required]
    pref_skills = [s.skill_name for s in job.skills if not s.is_required]

    match_result = matching_service.calculate_match(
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

    return StandardResponse(success=True, data=MatchBreakdownResponse.model_validate(match_result))
