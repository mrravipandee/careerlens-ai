import re
from typing import List, Tuple, Set
import spacy
from spacy.matcher import PhraseMatcher

from app.config import SKILLS_LIST, EDUCATION_KEYWORDS, SECTION_KEYWORDS


class NLPAnalyzer:
    """Service for NLP-based resume analysis using spaCy."""

    def __init__(self):
        """Initialize the NLP analyzer with spaCy model."""
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            raise RuntimeError(
                "spaCy model 'en_core_web_sm' not found. "
                "Run: python -m spacy download en_core_web_sm"
            )
        
        # Create phrase matcher for skills
        self.skill_matcher = PhraseMatcher(self.nlp.vocab, attr="LOWER")
        skill_patterns = [self.nlp.make_doc(skill.lower()) for skill in SKILLS_LIST]
        self.skill_matcher.add("SKILLS", skill_patterns)

    def extract_skills(self, text: str) -> List[str]:
        """
        Extract skills from resume text.
        
        Args:
            text: Resume text content
            
        Returns:
            List of detected skills
        """
        doc = self.nlp(text.lower())
        matches = self.skill_matcher(doc)
        
        found_skills: Set[str] = set()
        
        for match_id, start, end in matches:
            span = doc[start:end]
            # Find the original case from SKILLS_LIST
            for skill in SKILLS_LIST:
                if skill.lower() == span.text.lower():
                    found_skills.add(skill)
                    break
        
        # Additional pattern matching for skills with special characters
        text_lower = text.lower()
        for skill in SKILLS_LIST:
            skill_lower = skill.lower()
            # Check for exact word boundary match
            pattern = r'\b' + re.escape(skill_lower) + r'\b'
            if re.search(pattern, text_lower):
                found_skills.add(skill)
        
        return sorted(list(found_skills))

    def detect_education(self, text: str) -> str:
        """
        Detect education information from resume.
        
        Args:
            text: Resume text content
            
        Returns:
            Detected education string
        """
        text_lower = text.lower()
        doc = self.nlp(text)
        
        education_info = []
        
        # Look for education section
        lines = text.split('\n')
        in_education_section = False
        education_lines = []
        
        for line in lines:
            line_lower = line.lower().strip()
            
            # Check if entering education section
            if any(keyword in line_lower for keyword in SECTION_KEYWORDS["education"]):
                in_education_section = True
                continue
            
            # Check if leaving education section (entering another section)
            if in_education_section:
                if any(
                    any(kw in line_lower for kw in keywords)
                    for section, keywords in SECTION_KEYWORDS.items()
                    if section != "education"
                ):
                    in_education_section = False
                elif line.strip():
                    education_lines.append(line.strip())
        
        # Extract degree information
        degree_patterns = [
            r"(bachelor'?s?|master'?s?|ph\.?d\.?|b\.?tech|m\.?tech|b\.?sc|m\.?sc|mba|b\.?e\.?|m\.?e\.?)\s*(of|in)?\s*[\w\s]+",
            r"(computer science|information technology|engineering|data science)",
        ]
        
        for pattern in degree_patterns:
            matches = re.findall(pattern, text_lower, re.IGNORECASE)
            for match in matches:
                if isinstance(match, tuple):
                    education_info.append(" ".join(match).strip())
                else:
                    education_info.append(match.strip())
        
        # Use spaCy NER for organization names (universities)
        for ent in doc.ents:
            if ent.label_ == "ORG":
                org_lower = ent.text.lower()
                if any(kw in org_lower for kw in ["university", "college", "institute", "school"]):
                    education_info.append(ent.text)
        
        # Combine education lines if section was found
        if education_lines:
            return " | ".join(education_lines[:3])  # Limit to first 3 lines
        
        if education_info:
            # Remove duplicates and format
            unique_education = list(dict.fromkeys(education_info))
            return " | ".join(unique_education[:3])
        
        return "Not detected"

    def detect_experience_years(self, text: str) -> int:
        """
        Estimate years of experience from resume.
        
        Args:
            text: Resume text content
            
        Returns:
            Estimated years of experience
        """
        text_lower = text.lower()
        
        # Look for explicit years of experience mentions
        experience_patterns = [
            r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:experience|exp)',
            r'(?:experience|exp)\s*(?:of)?\s*(\d+)\+?\s*(?:years?|yrs?)',
            r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:in|of|working)',
        ]
        
        max_years = 0
        
        for pattern in experience_patterns:
            matches = re.findall(pattern, text_lower)
            for match in matches:
                try:
                    years = int(match)
                    if 0 < years < 50:  # Sanity check
                        max_years = max(max_years, years)
                except ValueError:
                    continue
        
        if max_years > 0:
            return max_years
        
        # Try to estimate from date ranges
        year_pattern = r'(19|20)\d{2}'
        years_found = re.findall(year_pattern, text)
        
        if len(years_found) >= 2:
            years_int = sorted([int(y + "00") // 100 for y in set(years_found)])
            if years_int:
                # Rough estimate based on year range
                year_range = max(years_int) - min(years_int)
                if 0 < year_range < 50:
                    return min(year_range, 30)
        
        return 0

    def detect_sections(self, text: str) -> dict[str, bool]:
        """
        Detect which sections are present in the resume.
        
        Args:
            text: Resume text content
            
        Returns:
            Dictionary of section presence
        """
        text_lower = text.lower()
        sections_found = {}
        
        for section, keywords in SECTION_KEYWORDS.items():
            sections_found[section] = any(
                keyword in text_lower for keyword in keywords
            )
        
        return sections_found
