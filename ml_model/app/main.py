from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.models import ResumeAnalysisResponse, HealthResponse, ErrorResponse
from app.config import CORS_ORIGINS
from app.services.pdf_extractor import PDFExtractor
from app.services.nlp_analyzer import NLPAnalyzer
from app.services.ats_scorer import ATSScorer

# Initialize FastAPI app
app = FastAPI(
    title="CareerLens AI - Resume Analyzer",
    description="NLP-powered resume analysis microservice",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
pdf_extractor = PDFExtractor()
nlp_analyzer = NLPAnalyzer()
ats_scorer = ATSScorer()


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint."""
    return {
        "service": "CareerLens AI - Resume Analyzer",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return HealthResponse()


@app.post(
    "/analyze-resume",
    response_model=ResumeAnalysisResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Bad Request"},
        500: {"model": ErrorResponse, "description": "Internal Server Error"},
    },
    tags=["Resume Analysis"],
)
async def analyze_resume(
    file: UploadFile = File(..., description="PDF resume file"),
    target_job_role: str = Form(..., description="Target job role for analysis"),
):
    """
    Analyze a resume PDF and return extracted information with ATS score.
    
    - **file**: PDF file containing the resume
    - **target_job_role**: Target job role for skill matching (e.g., "Frontend Developer")
    
    Returns extracted skills, education, experience, ATS score, and improvement suggestions.
    """
    
    # Validate file type
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Only PDF files are accepted."
        )
    
    # Validate file size (max 10MB)
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File too large. Maximum size is 10MB."
        )
    
    try:
        # Extract text from PDF
        raw_text = pdf_extractor.extract_text(contents)
        cleaned_text = pdf_extractor.clean_text(raw_text)
        word_count = pdf_extractor.get_word_count(cleaned_text)
        
        # NLP Analysis
        skills_found = nlp_analyzer.extract_skills(raw_text)
        education = nlp_analyzer.detect_education(raw_text)
        experience_years = nlp_analyzer.detect_experience_years(raw_text)
        sections_detected = nlp_analyzer.detect_sections(raw_text)
        
        # Calculate ATS score
        education_found = education != "Not detected"
        ats_score, suggestions = ats_scorer.calculate_score(
            skills_found=skills_found,
            word_count=word_count,
            sections_detected=sections_detected,
            target_job_role=target_job_role,
            education_found=education_found,
            experience_years=experience_years,
        )
        
        # Get missing skills for the role
        missing_skills = ats_scorer.get_missing_skills(skills_found, target_job_role)
        
        # Remove duplicate suggestions
        suggestions = list(dict.fromkeys(suggestions))
        
        return ResumeAnalysisResponse(
            skills_found=skills_found,
            missing_skills=missing_skills,
            education=education,
            experience_years=experience_years,
            ats_score=ats_score,
            suggestions=suggestions,
        )
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while processing the resume: {str(e)}"
        )


@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc: HTTPException):
    """Handle HTTP exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": "Request failed", "detail": exc.detail},
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc: Exception):
    """Handle general exceptions."""
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "detail": str(exc)},
    )
