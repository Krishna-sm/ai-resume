import re
from typing import Dict, Any, List, Optional

def clean_text(text: str) -> str:
    """Normalizes whitespace and removes unwanted non-printable characters."""
    if not text:
        return ""
    # Replace null bytes
    text = text.replace("\x00", "")
    # Normalize multiple whitespace and newlines
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n\s*\n+", "\n\n", text)
    return text.strip()

def extract_contact_info(text: str) -> Dict[str, Any]:
    """Extracts email, phone, github, linkedin from text using regex heuristics."""
    info = {
        "email": None,
        "phone": None,
        "linkedin": None,
        "github": None
    }

    # Email extraction
    email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
    if email_match:
        info["email"] = email_match.group(0).lower()

    # Phone extraction (international and local formats)
    phone_match = re.search(r"(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}", text)
    if phone_match:
        info["phone"] = phone_match.group(0).strip()

    # LinkedIn
    linkedin_match = re.search(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[\w-]+", text, re.IGNORECASE)
    if linkedin_match:
        info["linkedin"] = linkedin_match.group(0)

    # GitHub
    github_match = re.search(r"(?:https?://)?(?:www\.)?github\.com/[\w-]+", text, re.IGNORECASE)
    if github_match:
        info["github"] = github_match.group(0)

    return info

def segment_sections(text: str) -> Dict[str, str]:
    """
    Partitions resume text into standard structural sections:
    summary, skills, experience, education, projects, certifications.
    """
    sections = {
        "summary": "",
        "skills": "",
        "experience": "",
        "education": "",
        "projects": "",
        "certifications": ""
    }

    # Known section header regex patterns
    headers = [
        ("skills", r"(?:technical\s+skills|skills|technologies|competencies|tech\s+stack)"),
        ("experience", r"(?:work\s+experience|professional\s+experience|experience|employment\s+history)"),
        ("education", r"(?:education|academic\s+background|qualifications|academic\s+history)"),
        ("projects", r"(?:projects|academic\s+projects|personal\s+projects)"),
        ("certifications", r"(?:certifications|licenses\s+&\s+certifications|certificates)"),
        ("summary", r"(?:summary|professional\s+summary|about\s+me|profile)")
    ]

    # Combine into a master regex pattern to split
    pattern = r"(?im)^(?:\s*[\#\*\-]*\s*)(" + "|".join(h[1] for h in headers) + r")\s*[:\n]"
    splits = list(re.finditer(pattern, text))

    if not splits:
        # Fallback: Assign whole text to summary and experience
        sections["experience"] = text
        sections["skills"] = text
        return sections

    for i, match in enumerate(splits):
        header_text = match.group(1).lower().strip()
        start = match.end()
        end = splits[i+1].start() if i+1 < len(splits) else len(text)
        content = text[start:end].strip()

        # Identify which section key matches
        matched_key = None
        for key, h_pattern in headers:
            if re.search(h_pattern, header_text, re.IGNORECASE):
                matched_key = key
                break

        if matched_key:
            sections[matched_key] = (sections[matched_key] + "\n" + content).strip()

    return sections
