from app.services.skill_extractor import SkillExtractor
from app.services.matching_service import MatchingService

def test_skill_extractor_normalization():
    extractor = SkillExtractor()
    assert extractor.normalize_skill("reactjs") == "React"
    assert extractor.normalize_skill("postgres") == "PostgreSQL"
    assert extractor.normalize_skill("ts") == "TypeScript"
    assert extractor.normalize_skill("fast api") == "FastAPI"

def test_skill_extractor_from_text():
    extractor = SkillExtractor()
    text = "Full Stack developer experienced in ReactJS, TypeScript, FastAPI, PostgreSQL, and Docker."
    skills = extractor.extract_skills(text)
    assert "React" in skills
    assert "TypeScript" in skills
    assert "FastAPI" in skills
    assert "PostgreSQL" in skills
    assert "Docker" in skills

def test_matching_service_exact_fit():
    service = MatchingService()
    result = service.calculate_match(
        candidate_skills=["React", "TypeScript", "Python", "FastAPI"],
        candidate_experience_years=3.0,
        candidate_raw_text="Expert in React, TypeScript, Python and FastAPI.",
        job_required_skills=["React", "TypeScript"],
        job_preferred_skills=["Python", "FastAPI"],
        job_min_experience_years=2.0,
        job_description="Seeking a React and TypeScript engineer."
    )
    assert result["overall_match_score"] >= 90.0
    assert len(result["missing_skills"]) == 0
    assert result["experience_compatibility"]["is_compatible"] is True

def test_matching_service_partial_fit():
    service = MatchingService()
    result = service.calculate_match(
        candidate_skills=["React"],
        candidate_experience_years=1.0,
        candidate_raw_text="Junior React developer.",
        job_required_skills=["React", "TypeScript", "Python", "FastAPI"],
        job_preferred_skills=["Docker", "Kubernetes"],
        job_min_experience_years=3.0,
        job_description="Seeking senior engineer."
    )
    assert result["overall_match_score"] < 50.0
    assert len(result["missing_skills"]) > 0
    missing_names = [m["name"] for m in result["missing_skills"]]
    assert "TypeScript" in missing_names
    assert "FastAPI" in missing_names
