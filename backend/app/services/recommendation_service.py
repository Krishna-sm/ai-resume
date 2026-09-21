from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.job import Job
from app.repositories.job_repository import job_repo
from app.repositories.resume_repository import resume_repo
from app.repositories.user_repository import user_repo
from app.services.matching_service import matching_service

class RecommendationService:
    def get_recommendations_for_user(self, db: Session, user_id: int, limit: int = 10) -> List[Dict[str, Any]]:
        # 1. Fetch user's active resume or profile
        resume = resume_repo.get_latest_by_user(db, user_id)
        profile = user_repo.get_profile(db, user_id)

        candidate_skills = []
        candidate_exp = profile.experience_years if profile else 0.0
        raw_text = ""

        if resume and resume.parsed_data:
            candidate_skills = resume.parsed_data.extracted_skills or []
            if resume.parsed_data.estimated_experience_years:
                candidate_exp = max(candidate_exp, resume.parsed_data.estimated_experience_years)
            raw_text = resume.parsed_data.raw_text or ""

        # 2. Fetch all active jobs
        active_jobs, _ = job_repo.search_jobs(db, status="active", limit=100)

        recommendations = []
        for job in active_jobs:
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

            job_dict = {
                "id": job.id,
                "title": job.title,
                "company": job.company,
                "location": job.location,
                "employment_type": job.employment_type,
                "salary_range": job.salary_range,
                "min_experience_years": job.min_experience_years,
                "status": job.status,
                "required_skills": req_skills,
                "preferred_skills": pref_skills,
                "match_score": match_res["overall_match_score"],
                "match_breakdown": match_res,
                "created_at": job.created_at
            }
            recommendations.append(job_dict)

        # Sort by match score descending
        recommendations.sort(key=lambda x: x["match_score"], reverse=True)
        return recommendations[:limit]

recommendation_service = RecommendationService()
