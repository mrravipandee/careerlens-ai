from typing import List, Set

# Predefined skills to detect
SKILLS_LIST: List[str] = [
    "Python", "Java", "C++", "JavaScript", "React", "Node.js",
    "MongoDB", "SQL", "HTML", "CSS", "Machine Learning",
    "Deep Learning", "Data Science", "AWS", "Docker", "Git"
]

# Skills mapped to common job roles
JOB_ROLE_SKILLS: dict[str, Set[str]] = {
    "frontend developer": {"JavaScript", "React", "HTML", "CSS", "Git"},
    "backend developer": {"Python", "Java", "Node.js", "SQL", "MongoDB", "Git", "Docker"},
    "full stack developer": {"JavaScript", "React", "Node.js", "Python", "SQL", "MongoDB", "HTML", "CSS", "Git", "Docker"},
    "data scientist": {"Python", "Machine Learning", "Deep Learning", "Data Science", "SQL"},
    "machine learning engineer": {"Python", "Machine Learning", "Deep Learning", "Docker", "AWS", "Git"},
    "devops engineer": {"Docker", "AWS", "Git", "Python"},
    "software engineer": {"Python", "Java", "JavaScript", "Git", "SQL", "Docker"},
}

# Education keywords
EDUCATION_KEYWORDS: List[str] = [
    "bachelor", "master", "phd", "b.tech", "m.tech", "b.sc", "m.sc",
    "bsc", "msc", "mba", "bba", "b.e", "m.e", "diploma",
    "computer science", "information technology", "engineering",
    "data science", "artificial intelligence"
]

# Section keywords for resume parsing
SECTION_KEYWORDS: dict[str, List[str]] = {
    "education": ["education", "academic", "qualification", "degree", "university", "college"],
    "experience": ["experience", "employment", "work history", "professional experience", "career"],
    "projects": ["projects", "project work", "personal projects", "academic projects"],
    "skills": ["skills", "technical skills", "technologies", "competencies", "expertise"],
}

# CORS settings
CORS_ORIGINS: List[str] = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://career-lens.vercel.app",
]
