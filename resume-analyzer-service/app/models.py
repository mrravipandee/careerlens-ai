from typing import List
from pydantic import BaseModel, Field


class ResumeAnalysisResponse(BaseModel):
    """Response model for resume analysis."""
    
    skills_found: List[str] = Field(
        default_factory=list,
        description="List of skills detected in the resume"
    )
    missing_skills: List[str] = Field(
        default_factory=list,
        description="Recommended skills not found in the resume"
    )
    education: str = Field(
        default="",
        description="Detected education information"
    )
    experience_years: int = Field(
        default=0,
        ge=0,
        description="Estimated years of experience"
    )
    ats_score: int = Field(
        default=0,
        ge=0,
        le=100,
        description="ATS compatibility score (0-100)"
    )
    suggestions: List[str] = Field(
        default_factory=list,
        description="Improvement suggestions for the resume"
    )


class HealthResponse(BaseModel):
    """Health check response."""
    
    status: str = "healthy"
    service: str = "resume-analyzer"
    version: str = "1.0.0"


class ErrorResponse(BaseModel):
    """Error response model."""
    
    error: str
    detail: str
