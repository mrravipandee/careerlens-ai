from typing import List, Set, Tuple

from app.config import SKILLS_LIST, JOB_ROLE_SKILLS


class ATSScorer:
    """Service for calculating ATS compatibility scores."""

    def __init__(self):
        self.all_skills = set(SKILLS_LIST)

    def calculate_score(
        self,
        skills_found: List[str],
        word_count: int,
        sections_detected: dict[str, bool],
        target_job_role: str,
        education_found: bool,
        experience_years: int
    ) -> Tuple[int, List[str]]:
        """
        Calculate ATS compatibility score.
        
        Args:
            skills_found: List of skills detected in resume
            word_count: Total word count of resume
            sections_detected: Dictionary of detected sections
            target_job_role: Target job role for matching
            education_found: Whether education was detected
            experience_years: Detected years of experience
            
        Returns:
            Tuple of (score, suggestions)
        """
        score = 0
        suggestions = []
        
        # 1. Skills Score (max 30 points)
        skill_score, skill_suggestions = self._score_skills(
            skills_found, target_job_role
        )
        score += skill_score
        suggestions.extend(skill_suggestions)
        
        # 2. Resume Length Score (max 15 points)
        length_score, length_suggestions = self._score_length(word_count)
        score += length_score
        suggestions.extend(length_suggestions)
        
        # 3. Section Detection Score (max 25 points)
        section_score, section_suggestions = self._score_sections(sections_detected)
        score += section_score
        suggestions.extend(section_suggestions)
        
        # 4. Keyword Matching Score (max 20 points)
        keyword_score, keyword_suggestions = self._score_keywords(
            skills_found, target_job_role
        )
        score += keyword_score
        suggestions.extend(keyword_suggestions)
        
        # 5. Education & Experience Score (max 10 points)
        exp_edu_score, exp_edu_suggestions = self._score_experience_education(
            education_found, experience_years
        )
        score += exp_edu_score
        suggestions.extend(exp_edu_suggestions)
        
        # Ensure score is within bounds
        score = max(0, min(100, score))
        
        return score, suggestions

    def _score_skills(
        self, skills_found: List[str], target_job_role: str
    ) -> Tuple[int, List[str]]:
        """Score based on skills presence."""
        suggestions = []
        
        # Get role-specific skills
        role_skills = self._get_role_skills(target_job_role)
        
        if not skills_found:
            return 0, ["Add technical skills to your resume"]
        
        # Calculate skill coverage
        skill_count = len(skills_found)
        
        if skill_count >= 8:
            score = 30
        elif skill_count >= 5:
            score = 25
        elif skill_count >= 3:
            score = 18
        else:
            score = 10
            suggestions.append("Add more technical skills relevant to the role")
        
        return score, suggestions

    def _score_length(self, word_count: int) -> Tuple[int, List[str]]:
        """Score based on resume length."""
        suggestions = []
        
        if word_count < 150:
            score = 5
            suggestions.append("Resume is too short. Add more details about your experience and projects")
        elif word_count < 300:
            score = 10
            suggestions.append("Consider adding more content to highlight your achievements")
        elif word_count <= 800:
            score = 15  # Optimal length
        else:
            score = 12
            suggestions.append("Resume might be too long. Keep it concise (1-2 pages)")
        
        return score, suggestions

    def _score_sections(
        self, sections_detected: dict[str, bool]
    ) -> Tuple[int, List[str]]:
        """Score based on section presence."""
        suggestions = []
        score = 0
        
        section_points = {
            "education": 6,
            "experience": 8,
            "projects": 6,
            "skills": 5,
        }
        
        for section, points in section_points.items():
            if sections_detected.get(section, False):
                score += points
            else:
                suggestions.append(f"Add a '{section.title()}' section to your resume")
        
        return score, suggestions

    def _score_keywords(
        self, skills_found: List[str], target_job_role: str
    ) -> Tuple[int, List[str]]:
        """Score based on job role keyword matching."""
        suggestions = []
        
        role_skills = self._get_role_skills(target_job_role)
        
        if not role_skills:
            # If role not found, give average score
            return 10, []
        
        # Calculate overlap
        skills_set = set(skills_found)
        matching_skills = skills_set.intersection(role_skills)
        match_percentage = len(matching_skills) / len(role_skills) * 100
        
        if match_percentage >= 80:
            score = 20
        elif match_percentage >= 60:
            score = 16
        elif match_percentage >= 40:
            score = 12
        elif match_percentage >= 20:
            score = 8
        else:
            score = 4
            suggestions.append(f"Add more skills relevant to {target_job_role}")
        
        return score, suggestions

    def _score_experience_education(
        self, education_found: bool, experience_years: int
    ) -> Tuple[int, List[str]]:
        """Score based on education and experience."""
        suggestions = []
        score = 0
        
        if education_found:
            score += 5
        else:
            suggestions.append("Clearly highlight your educational qualifications")
        
        if experience_years > 0:
            score += 5
        else:
            suggestions.append("Include quantifiable work experience with years")
        
        return score, suggestions

    def _get_role_skills(self, target_job_role: str) -> Set[str]:
        """Get skills for a specific job role."""
        role_lower = target_job_role.lower().strip()
        
        # Try exact match first
        if role_lower in JOB_ROLE_SKILLS:
            return JOB_ROLE_SKILLS[role_lower]
        
        # Try partial match
        for role, skills in JOB_ROLE_SKILLS.items():
            if role in role_lower or role_lower in role:
                return skills
        
        # Default to general software engineer skills
        return JOB_ROLE_SKILLS.get("software engineer", set())

    def get_missing_skills(
        self, skills_found: List[str], target_job_role: str
    ) -> List[str]:
        """Get skills that are missing for the target role."""
        role_skills = self._get_role_skills(target_job_role)
        skills_set = set(skills_found)
        
        missing = role_skills - skills_set
        return sorted(list(missing))
