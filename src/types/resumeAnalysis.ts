// Types for Resume Analysis API responses

export interface ResumeAnalysisRequest {
  file: File;
  target_job_role?: string;
}

// Course recommendation interface
export interface CourseRecommendation {
  title: string;
  platform: string;
  skill: string;
  url: string;
  duration: string;
  level: "beginner" | "intermediate" | "advanced";
}

// Career gap interface
export interface CareerGap {
  type: "employment" | "skill" | "education";
  description: string;
  severity: "low" | "medium" | "high";
  suggestion: string;
}

// Python API response format (base)
export interface PythonAnalysisResponse {
  skills_found: string[];
  missing_skills: string[];
  education: string;
  experience_years: number;
  ats_score: number;
  suggestions: string[];
}

// Enhanced API response with additional processed data
export interface EnhancedAnalysisResponse extends PythonAnalysisResponse {
  overall_score: number;
  course_recommendations: CourseRecommendation[];
  career_gaps: CareerGap[];
  strengths: Strength[];
  improvements: Improvement[];
  job_matches: JobMatch[];
  target_job_role: string;
  file_name: string;
}

// Transformed data for UI components
export interface Strength {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
}

export interface Improvement {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  action: string;
}

export interface JobMatch {
  title: string;
  industry: string;
  match: number;
  salary?: string;
  location?: string;
  growth?: string;
}

export interface TransformedAnalysisData {
  analysisId: string | null;
  overallScore: number;
  atsScore: number;
  strengths: Strength[];
  improvements: Improvement[];
  keywordMatches: Record<string, string[]>;
  atsData: {
    matches: string[];
    missing: string[];
  };
  jobMatches: JobMatch[];
  courseRecommendations: CourseRecommendation[];
  careerGaps: CareerGap[];
  education: string;
  experienceYears: number;
  targetJobRole: string;
  fileName: string;
}

export interface ResumeAnalysisResponse {
  success: boolean;
  analysisId: string | null;
  data: EnhancedAnalysisResponse;
}

export interface ResumeAnalysisError {
  error: string;
}

// Transform API response to UI format
export function transformAnalysisData(
  data: EnhancedAnalysisResponse,
  analysisId: string | null
): TransformedAnalysisData {
  return {
    analysisId,
    overallScore: data.overall_score,
    atsScore: data.ats_score,
    strengths: data.strengths,
    improvements: data.improvements,
    keywordMatches: {
      "Skills Found": data.skills_found.slice(0, 10),
      "Missing Skills": data.missing_skills.slice(0, 10),
    },
    atsData: {
      matches: data.skills_found,
      missing: data.missing_skills,
    },
    jobMatches: data.job_matches,
    courseRecommendations: data.course_recommendations,
    careerGaps: data.career_gaps,
    education: data.education,
    experienceYears: data.experience_years,
    targetJobRole: data.target_job_role,
    fileName: data.file_name,
  };
}

// Helper function to analyze resume via API
export async function analyzeResume(
  file: File,
  targetJobRole?: string
): Promise<ResumeAnalysisResponse> {
  const formData = new FormData();
  formData.append("file", file);
  if (targetJobRole) {
    formData.append("target_job_role", targetJobRole);
  }

  const response = await fetch("/api/resume/analyze", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to analyze resume");
  }

  return response.json();
}
