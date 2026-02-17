import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import ResumeAnalysis from "@/models/ResumeAnalysis";
import Resume from "@/models/Resume";
import CareerReport from "@/models/CareerReport";

// POST - Sync existing ResumeAnalysis records to Resume and CareerReport models
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    // Get all analyses for the user
    const analyses = await ResumeAnalysis.find({ userId: user._id });

    let resumesCreated = 0;
    let reportsCreated = 0;

    for (const analysis of analyses) {
      // Check if Resume exists for this file
      const existingResume = await Resume.findOne({
        userId: user._id,
        fileName: analysis.fileName,
      });

      if (!existingResume) {
        // Create Resume record
        await Resume.create({
          userId: user._id,
          fileName: analysis.fileName,
          atsScore: analysis.overallScore || analysis.atsScore || 0,
          size: 1024 * 100, // Default 100KB if unknown
          fileType: analysis.fileName?.endsWith('.docx') ? 'DOCX' : 'PDF',
          uploadedAt: analysis.createdAt,
          lastAnalyzed: analysis.createdAt,
        });
        resumesCreated++;
      }

      // Check if CareerReport exists for this analysis
      const existingReport = await CareerReport.findOne({
        userId: user._id,
        title: { $regex: analysis.fileName, $options: 'i' },
      });

      if (!existingReport) {
        // Create CareerReport
        const skills = analysis.skills?.found || [];
        await CareerReport.create({
          userId: user._id,
          title: `Resume Analysis - ${analysis.fileName}`,
          description: `Analysis for ${analysis.targetJobRole || 'General'} role. ATS Score: ${analysis.overallScore || analysis.atsScore}%.`,
          matchPercentage: analysis.overallScore || analysis.atsScore || 0,
          category: "Skill Assessment",
          skills: skills.slice(0, 10),
          recommendations: analysis.improvements?.slice(0, 5).map((imp) => imp.action || imp.description) || [],
          createdAt: analysis.createdAt,
        });
        reportsCreated++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Synced ${resumesCreated} resumes and ${reportsCreated} reports`,
      data: {
        analysesFound: analyses.length,
        resumesCreated,
        reportsCreated,
      },
    });
  } catch (error) {
    console.error("Sync error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to sync data" },
      { status: 500 }
    );
  }
}
