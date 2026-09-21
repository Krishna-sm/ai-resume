import re
from typing import Dict, Any, List
from app.utils.pdf_extractor import extract_text_from_pdf
from app.utils.text_processing import clean_text, extract_contact_info, segment_sections
from app.services.skill_extractor import skill_extractor

class ResumeParser:
    def parse_file(self, file_path: str) -> Dict[str, Any]:
        """
        Runs the full NLP pipeline on an uploaded PDF resume.
        """
        # 1. Extract raw text
        raw_text = extract_text_from_pdf(file_path)
        cleaned_text = clean_text(raw_text)

        # 2. Extract structured contact coordinates
        contact_info = extract_contact_info(cleaned_text)

        # 3. Structural section segmentation
        sections = segment_sections(cleaned_text)

        # 4. Extract and normalize skills across sections
        skills_text = sections.get("skills", "") + "\n" + sections.get("experience", "") + "\n" + sections.get("projects", "")
        if not skills_text.strip():
            skills_text = cleaned_text
        extracted_skills = skill_extractor.extract_skills(skills_text)

        # 5. Extract Education items
        education_items = self._parse_education(sections.get("education", "") or cleaned_text)

        # 6. Extract Experience items & estimate years
        experience_items, exp_years = self._parse_experience(sections.get("experience", "") or cleaned_text)

        return {
            "raw_text": cleaned_text,
            "contact_info": contact_info,
            "extracted_skills": extracted_skills,
            "extracted_education": education_items,
            "extracted_experience": experience_items,
            "estimated_experience_years": exp_years
        }

    def _parse_education(self, text: str) -> List[Dict[str, Any]]:
        items = []
        # Look for degrees
        degree_patterns = [
            r"(?:bachelor|master|b\.tech|m\.tech|b\.e|m\.e|bca|mca|b\.sc|m\.sc|phd|diploma)\s*(?:of|in)?\s*[a-zA-Z\s]+",
            r"(?:computer science|information technology|software engineering|data science)"
        ]
        lines = [l.strip() for l in text.split("\n") if len(l.strip()) > 3]
        for line in lines:
            for pat in degree_patterns:
                if re.search(pat, line, re.IGNORECASE):
                    # Look for graduation year
                    year_match = re.search(r"\b(19\d{2}|20\d{2})\b", line)
                    year = year_match.group(0) if year_match else None
                    items.append({
                        "degree": line,
                        "institution": "University / College",
                        "year": year
                    })
                    break
        return items[:4]  # Top detected

    def _parse_experience(self, text: str) -> (List[Dict[str, Any]], float):
        items = []
        # Estimate total experience years by finding date ranges (e.g., 2021 - 2024, or '3 years')
        total_years = 0.0

        # Pattern: "X years" / "X+ years of experience"
        year_exp_match = re.search(r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years|yrs)\b", text, re.IGNORECASE)
        if year_exp_match:
            try:
                total_years = float(year_exp_match.group(1))
            except ValueError:
                total_years = 0.0

        # Also search date intervals e.g. 2020 - 2024 or 2022 - Present
        ranges = re.findall(r"\b(20\d{2})\s*[-–—to]+\s*(20\d{2}|present|current)\b", text, re.IGNORECASE)
        if ranges and total_years == 0.0:
            calc_years = 0.0
            for start_str, end_str in ranges:
                try:
                    start_yr = int(start_str)
                    end_yr = 2026 if "present" in end_str.lower() or "current" in end_str.lower() else int(end_str)
                    diff = max(0, end_yr - start_yr)
                    calc_years += diff
                except Exception:
                    pass
            total_years = min(15.0, calc_years)

        # Extract basic experience blocks
        lines = [l.strip() for l in text.split("\n") if len(l.strip()) > 5]
        for line in lines[:5]:
            if any(role_kw in line.lower() for role_kw in ["developer", "engineer", "intern", "manager", "analyst", "lead", "architect", "designer"]):
                items.append({
                    "role": line,
                    "company": "Organization",
                    "duration": "Detected Timeline",
                    "description": line
                })

        return items[:5], round(total_years, 1)

resume_parser = ResumeParser()
