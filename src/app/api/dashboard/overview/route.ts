import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Resume from "@/models/Resume";
import CareerReport from "@/models/CareerReport";
import ResumeAnalysis from "@/models/ResumeAnalysis";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import { DashboardStats } from "@/lib/dashboard-helpers";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    // Get counts and stats in parallel
    const [
      totalResumes,
      totalReports,
      totalAnalyses,
      averageMatchScore,
      recentActivity,
    ] = await Promise.all([
      // Total resumes uploaded by user
      Resume.countDocuments({ userId: user._id }),
      
      // Total career reports
      CareerReport.countDocuments({ userId: user._id, isArchived: false }),
      
      // Total analyses (career paths)
      ResumeAnalysis.countDocuments({ userId: user._id }),
      
      // Average match score from career reports
      CareerReport.getAverageMatchScore(user._id),
      
      // Recent activity count (last 7 days)
      getRecentActivityCount(user._id.toString()),
    ]);

    const stats: DashboardStats = {
      totalResumes,
      totalReports,
      totalCareerPaths: totalAnalyses,
      averageMatchScore,
      recentActivity,
    };

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch dashboard overview" },
      { status: 500 }
    );
  }
}

async function getRecentActivityCount(userId: string): Promise<number> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [resumeActivity, reportActivity, analysisActivity] = await Promise.all([
    Resume.countDocuments({
      userId,
      uploadedAt: { $gte: sevenDaysAgo },
    }),
    CareerReport.countDocuments({
      userId,
      createdAt: { $gte: sevenDaysAgo },
    }),
    ResumeAnalysis.countDocuments({
      userId,
      createdAt: { $gte: sevenDaysAgo },
    }),
  ]);

  return resumeActivity + reportActivity + analysisActivity;
}
