from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import require_role
from app.models.user import User
from app.models.job import Job, JobSkill
from app.models.application import Application, MatchResult
from app.repositories.job_repository import job_repo
from app.repositories.resume_repository import resume_repo
from app.repositories.user_repository import user_repo
from app.schemas.analytics import RecruiterAnalyticsResponse, CandidateAnalyticsResponse, StatusCount
from app.schemas.common import StandardResponse

router = APIRouter(prefix="/analytics", tags=["Analytics & Dashboards"])

@router.get("/recruiter", response_model=StandardResponse[RecruiterAnalyticsResponse])
def get_recruiter_dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter"))
):
    # Fetch jobs owned by recruiter
    jobs = db.query(Job).filter(Job.recruiter_id == current_user.id).all()
    job_ids = [j.id for j in jobs]
    active_jobs = [j for j in jobs if j.status == "active"]

    if not job_ids:
        return StandardResponse(
            success=True,
            data=RecruiterAnalyticsResponse(
                total_jobs=0,
                active_jobs=0,
                total_applications=0,
                shortlisted_count=0,
                hired_count=0,
                average_match_score=0.0,
                applications_by_status=[],
                top_demanded_skills=[]
            )
        )

    # Fetch applications for these jobs
    apps = db.query(Application).filter(Application.job_id.in_(job_ids)).all()
    app_ids = [a.id for a in apps]

    # Calculate status counts
    status_counts_dict = Counter(a.status for a in apps)
    status_list = [StatusCount(status=k, count=v) for k, v in status_counts_dict.items()]

    shortlisted = status_counts_dict.get("shortlisted", 0)
    hired = status_counts_dict.get("hired", 0)

    # Average match score
    match_results = db.query(MatchResult).filter(MatchResult.application_id.in_(app_ids)).all() if app_ids else []
    avg_score = (
        round(sum(m.overall_match_score for m in match_results) / len(match_results), 1)
        if match_results else 0.0
    )

    # Top demanded skills across recruiter's jobs
    skills = db.query(JobSkill).filter(JobSkill.job_id.in_(job_ids)).all()
    skill_counts = Counter(s.skill_name for s in skills).most_common(8)
    top_skills = [{"skill": s[0], "count": s[1]} for s in skill_counts]

    return StandardResponse(
        success=True,
        data=RecruiterAnalyticsResponse(
            total_jobs=len(jobs),
            active_jobs=len(active_jobs),
            total_applications=len(apps),
            shortlisted_count=shortlisted,
            hired_count=hired,
            average_match_score=avg_score,
            applications_by_status=status_list,
            top_demanded_skills=top_skills
        )
    )

@router.get("/candidate", response_model=StandardResponse[CandidateAnalyticsResponse])
def get_candidate_dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    profile = user_repo.get_profile(db, current_user.id)
    resume = resume_repo.get_latest_by_user(db, current_user.id)
    apps = db.query(Application).filter(Application.candidate_id == current_user.id).all()

    # Calculate completeness
    completeness = 20  # Baseline for registration
    if profile:
        if profile.phone: completeness += 10
        if profile.location: completeness += 10
        if profile.headline: completeness += 15
        if profile.github_url or profile.linkedin_url: completeness += 15
    if resume and resume.status == "processed":
        completeness += 30

    completeness = min(100, completeness)

    status_counts = Counter(a.status for a in apps)
    status_list = [StatusCount(status=k, count=v) for k, v in status_counts.items()]

    app_ids = [a.id for a in apps]
    match_results = db.query(MatchResult).filter(MatchResult.application_id.in_(app_ids)).all() if app_ids else []
    avg_score = (
        round(sum(m.overall_match_score for m in match_results) / len(match_results), 1)
        if match_results else 0.0
    )

    detected_skills = (
        resume.parsed_data.extracted_skills[:10]
        if (resume and resume.parsed_data and resume.parsed_data.extracted_skills)
        else []
    )

    return StandardResponse(
        success=True,
        data=CandidateAnalyticsResponse(
            profile_completeness=completeness,
            total_applications=len(apps),
            under_review_count=status_counts.get("under_review", 0),
            shortlisted_count=status_counts.get("shortlisted", 0),
            average_match_score=avg_score,
            top_detected_skills=detected_skills,
            applications_by_status=status_list
        )
    )
