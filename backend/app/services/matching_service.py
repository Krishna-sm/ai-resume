from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.services.skill_extractor import skill_extractor, SkillExtractor

class MatchingService:
    def __init__(self, extractor: SkillExtractor = skill_extractor):
        self.extractor = extractor
        self.vectorizer = TfidfVectorizer(stop_words="english", max_features=1000)

    def calculate_match(
        self,
        candidate_skills: List[str],
        candidate_experience_years: float,
        candidate_raw_text: str,
        job_required_skills: List[str],
        job_preferred_skills: List[str],
        job_min_experience_years: float,
        job_description: str,
        job_id: int = 1,
        job_title: str = "Job Position",
        company: str = "Company"
    ) -> Dict[str, Any]:
        """
        Computes transparent, explainable match breakdown between candidate profile and job requirements.
        """
        # 1. Normalize skill collections
        norm_candidate_skills = set(self.extractor.normalize_skill(s) for s in candidate_skills)
        norm_req_skills = [self.extractor.normalize_skill(s) for s in job_required_skills if s.strip()]
        norm_pref_skills = [self.extractor.normalize_skill(s) for s in job_preferred_skills if s.strip()]

        # 2. Skill Score Calculation ($S_{skill}$)
        matched_skills: List[Dict[str, Any]] = []
        missing_skills: List[Dict[str, Any]] = []

        req_matched_count = 0
        for skill in norm_req_skills:
            if skill in norm_candidate_skills:
                req_matched_count += 1
                matched_skills.append({
                    "name": skill,
                    "category": self.extractor.get_skill_category(skill),
                    "is_required": True
                })
            else:
                missing_skills.append({
                    "name": skill,
                    "category": self.extractor.get_skill_category(skill),
                    "is_required": True,
                    "impact": "high"
                })

        pref_matched_count = 0
        for skill in norm_pref_skills:
            if skill in norm_candidate_skills:
                pref_matched_count += 1
                matched_skills.append({
                    "name": skill,
                    "category": self.extractor.get_skill_category(skill),
                    "is_required": False
                })
            else:
                missing_skills.append({
                    "name": skill,
                    "category": self.extractor.get_skill_category(skill),
                    "is_required": False,
                    "impact": "moderate"
                })

        # Calculate weighted skill score
        req_ratio = (req_matched_count / len(norm_req_skills)) if norm_req_skills else 1.0
        pref_ratio = (pref_matched_count / len(norm_pref_skills)) if norm_pref_skills else 1.0

        if norm_req_skills and norm_pref_skills:
            skill_score = (0.75 * req_ratio + 0.25 * pref_ratio) * 100.0
        elif norm_req_skills:
            skill_score = req_ratio * 100.0
        elif norm_pref_skills:
            skill_score = pref_ratio * 100.0
        else:
            skill_score = 100.0

        # 3. Experience Score Calculation ($S_{exp}$)
        if job_min_experience_years <= 0:
            exp_score = 100.0
            exp_status = "Meets or exceeds requirement"
            is_compatible = True
        else:
            exp_ratio = candidate_experience_years / job_min_experience_years
            exp_score = min(100.0, exp_ratio * 100.0)
            if candidate_experience_years >= job_min_experience_years:
                exp_status = "Meets or exceeds requirement"
                is_compatible = True
            elif candidate_experience_years >= job_min_experience_years * 0.7:
                exp_status = "Close to required experience threshold"
                is_compatible = True
            else:
                exp_status = "Below recommended minimum experience"
                is_compatible = False

        # 4. Semantic Cosine Score Calculation ($S_{cosine}$)
        cosine_score = self._calculate_semantic_cosine(
            resume_text=candidate_raw_text or " ".join(candidate_skills),
            job_text=job_description + " " + " ".join(norm_req_skills + norm_pref_skills)
        )

        # 5. Composite Weighted Match Score
        # Weights: 60% Skill + 25% Experience + 15% Semantic Cosine
        overall_score = (0.60 * skill_score) + (0.25 * exp_score) + (0.15 * cosine_score)
        overall_score = round(min(100.0, max(0.0, overall_score)), 1)
        skill_score = round(skill_score, 1)
        exp_score = round(exp_score, 1)
        cosine_score = round(cosine_score, 1)

        # 6. Generate Explainability Rationale
        explanation = self._generate_explanation(
            overall_score=overall_score,
            req_matched=req_matched_count,
            req_total=len(norm_req_skills),
            pref_matched=pref_matched_count,
            pref_total=len(norm_pref_skills),
            candidate_years=candidate_experience_years,
            req_years=job_min_experience_years
        )

        return {
            "job_id": job_id,
            "job_title": job_title,
            "company": company,
            "overall_match_score": overall_score,
            "score_breakdown": {
                "skill_score": skill_score,
                "experience_score": exp_score,
                "semantic_cosine_score": cosine_score
            },
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "experience_compatibility": {
                "required_years": job_min_experience_years,
                "detected_years": candidate_experience_years,
                "status": exp_status,
                "is_compatible": is_compatible
            },
            "explanation": explanation
        }

    def _calculate_semantic_cosine(self, resume_text: str, job_text: str) -> float:
        try:
            if not resume_text.strip() or not job_text.strip():
                return 50.0
            tfidf_matrix = self.vectorizer.fit_transform([resume_text, job_text])
            sim = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            # Scale 0.0-1.0 to 0-100 with a natural baseline
            score = float(sim) * 100.0
            return max(0.0, min(100.0, score))
        except Exception:
            return 60.0

    def _generate_explanation(
        self,
        overall_score: float,
        req_matched: int,
        req_total: int,
        pref_matched: int,
        pref_total: int,
        candidate_years: float,
        req_years: float
    ) -> str:
        parts = []
        if req_total > 0:
            if req_matched == req_total:
                parts.append(f"Strong fit: matches all {req_total}/{req_total} mandatory technical skills.")
            else:
                parts.append(f"Matches {req_matched}/{req_total} required skills.")
        
        if pref_total > 0 and pref_matched > 0:
            parts.append(f"Possesses {pref_matched}/{pref_total} preferred bonus skills.")

        if req_years > 0:
            if candidate_years >= req_years:
                parts.append(f"Experience criteria satisfied ({candidate_years} yrs detected vs {req_years} yrs required).")
            else:
                parts.append(f"Slight experience gap ({candidate_years} yrs detected vs {req_years} yrs required).")

        if not parts:
            parts.append("Candidate matches general profile criteria.")

        return " ".join(parts)

matching_service = MatchingService()
