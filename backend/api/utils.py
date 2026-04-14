import re

def parse_resume_text(text):
    """
    Parse resume text into sections using simple keyword-based matching.
    """
    sections = {
        "skills": "",
        "education": "",
        "experience": "",
        "projects": "",
        "certifications": "",
    }

    patterns = {
        "skills": r"(skills|technical skills|core competencies)(.*?)(education|experience|projects|certifications|$)",
        "education": r"(education|academic)(.*?)(experience|skills|projects|certifications|$)",
        "experience": r"(experience|work experience|employment)(.*?)(skills|education|projects|certifications|$)",
        "projects": r"(projects|academic projects|personal projects)(.*?)(experience|skills|education|certifications|$)",
        "certifications": r"(certifications|courses|training)(.*?)(experience|skills|education|projects|$)",
    }

    text_lower = text.lower()

    for key, pattern in patterns.items():
        match = re.search(pattern, text_lower, re.S)
        if match:
            sections[key] = match.group(2).strip()

    return sections
