# Resume Analyzer Microservice

Python FastAPI microservice for CareerLens AI that analyzes resumes using NLP.

## Features

- PDF text extraction
- Skills detection using spaCy NLP
- Education and experience extraction
- ATS score calculation
- Job role keyword matching

## Setup

### 1. Create virtual environment

```bash
cd resume-analyzer-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Download spaCy model

```bash
python -m spacy download en_core_web_sm
```

### 4. Run the server

```bash
uvicorn app.main:app --reload --port 8000
```

## API Endpoints

### POST /analyze-resume

Analyzes a resume PDF and returns extracted information with ATS score.

**Request:**
- `file`: PDF file (multipart/form-data)
- `target_job_role`: Target job role string (form field)

**Response:**
```json
{
  "skills_found": ["Python", "React", "MongoDB"],
  "missing_skills": ["AWS", "Docker"],
  "education": "Bachelor's in Computer Science",
  "experience_years": 3,
  "ats_score": 75,
  "suggestions": [
    "Add more technical skills relevant to the role",
    "Include quantifiable achievements"
  ]
}
```

### GET /health

Health check endpoint.

## Project Structure

```
resume-analyzer-service/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application
│   ├── models.py            # Pydantic models
│   ├── services/
│   │   ├── __init__.py
│   │   ├── pdf_extractor.py # PDF text extraction
│   │   ├── nlp_analyzer.py  # spaCy NLP processing
│   │   └── ats_scorer.py    # ATS scoring logic
│   └── config.py            # Configuration
├── requirements.txt
└── README.md
```
