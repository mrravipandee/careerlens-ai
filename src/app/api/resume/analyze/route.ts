import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import ResumeAnalysis from "@/models/ResumeAnalysis";
import Resume from "@/models/Resume";
import CareerReport from "@/models/CareerReport";
import { generateCourseRecommendations, detectCareerGaps, generateStrengths, generateImprovements, generateJobMatches } from "@/lib/analysis-helpers";

const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://127.0.0.1:8000";

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user (optional - analysis works for guests too)
    const user = await getAuthenticatedUser(request);
    
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const targetJobRole = formData.get("target_job_role") as string | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.includes("pdf")) {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size must be less than 5MB" },
        { status: 400 }
      );
    }

    // Create FormData for Python API
    const pythonFormData = new FormData();
    pythonFormData.append("file", file);
    // Python API requires target_job_role, default to "General" if not provided
    const role = targetJobRole || "General";
    pythonFormData.append("target_job_role", role);

    // Send to Python backend
    const response = await fetch(`${PYTHON_API_URL}/analyze-resume`, {
      method: "POST",
      body: pythonFormData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.detail || "Failed to analyze resume" },
        { status: response.status }
      );
    }

    const pythonResult = await response.json();

    // Generate enhanced analysis data
    const courseRecommendations = generateCourseRecommendations(pythonResult.missing_skills, role);
    const careerGaps = detectCareerGaps(pythonResult, role);
    const strengths = generateStrengths(pythonResult);
    const improvements = generateImprovements(pythonResult);
    const jobMatches = generateJobMatches(pythonResult.skills_found);

    // Calculate overall score
    let overallScore = pythonResult.ats_score;
    if (pythonResult.skills_found.length >= 5) overallScore = Math.min(100, overallScore + 5);
    if (pythonResult.experience_years > 2) overallScore = Math.min(100, overallScore + 5);
    if (pythonResult.education) overallScore = Math.min(100, overallScore + 5);

    // Build enhanced response
    const enhancedResult = {
      ...pythonResult,
      overall_score: overallScore,
      course_recommendations: courseRecommendations,
      career_gaps: careerGaps,
      strengths,
      improvements,
      job_matches: jobMatches,
      target_job_role: role,
      file_name: file.name,
    };

    // Save to database if user is authenticated
    let analysisId = null;
    if (user) {
      try {
        await connectDB();
        
        // 1. Save to ResumeAnalysis
        const savedAnalysis = await ResumeAnalysis.create({
          userId: user._id,
          fileName: file.name,
          targetJobRole: role,
          overallScore,
          atsScore: pythonResult.ats_score,
          skills: {
            found: pythonResult.skills_found,
            missing: pythonResult.missing_skills,
          },
          strengths,
          improvements,
          jobMatches,
          courseRecommendations,
          careerGaps,
          education: pythonResult.education,
          experienceYears: pythonResult.experience_years,
          summary: pythonResult.suggestions?.join(". ") || "",
        });
        analysisId = savedAnalysis._id.toString();

        // 2. Save/Update Resume record
        const existingResume = await Resume.findOne({ 
          userId: user._id, 
          fileName: file.name 
        });

        if (existingResume) {
          // Update existing resume
          await Resume.findByIdAndUpdate(existingResume._id, {
            atsScore: overallScore,
            lastAnalyzed: new Date(),
          });
        } else {
          // Create new resume record
          await Resume.create({
            userId: user._id,
            fileName: file.name,
            atsScore: overallScore,
            size: file.size,
            fileType: file.type.includes("pdf") ? "PDF" : "DOCX",
            uploadedAt: new Date(),
            lastAnalyzed: new Date(),
          });
        }

        // 3. Create Career Report
        const reportTitle = `Resume Analysis - ${file.name}`;
        const reportDescription = `Analysis for ${role} role. ATS Score: ${overallScore}%. Skills found: ${pythonResult.skills_found.length}. Areas for improvement: ${pythonResult.missing_skills.length}.`;
        
        await CareerReport.create({
          userId: user._id,
          title: reportTitle,
          description: reportDescription,
          matchPercentage: overallScore,
          category: "Skill Assessment",
          skills: pythonResult.skills_found.slice(0, 10),
          recommendations: pythonResult.suggestions || improvements.map((i: { action: string }) => i.action).slice(0, 5),
        });

      } catch (dbError) {
        console.error("Failed to save analysis to database:", dbError);
        // Continue without saving - don't fail the request
      }
    }

    return NextResponse.json({
      success: true,
      analysisId,
      data: enhancedResult,
    });
  } catch (error) {
    console.error("Resume analysis error:", error);
    return NextResponse.json(
      { error: "Internal server error while analyzing resume" },
      { status: 500 }
    );
  }
}
