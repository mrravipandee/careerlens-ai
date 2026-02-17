import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Resume from "@/models/Resume";
import CareerReport from "@/models/CareerReport";
import ResumeAnalysis from "@/models/ResumeAnalysis";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import { DashboardHistoryItem, formatRelativeTime, truncateText } from "@/lib/dashboard-helpers";

interface HistoryEntry {
  id: string;
  type: "resume" | "report" | "analysis";
  title: string;
  description: string;
  timestamp: Date;
  score?: number;
}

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

    // Get query params
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const type = searchParams.get("type"); // "resume" | "report" | "analysis" | null (all)
    const days = parseInt(searchParams.get("days") || "30", 10);

    // Calculate date filter
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Fetch data based on type filter
    const historyEntries: HistoryEntry[] = [];

    if (!type || type === "resume") {
      const resumes = await Resume.find({
        userId: user._id,
        uploadedAt: { $gte: startDate },
      })
        .sort({ uploadedAt: -1 })
        .lean();

      resumes.forEach((resume) => {
        historyEntries.push({
          id: resume._id.toString(),
          type: "resume",
          title: resume.fileName,
          description: `Resume uploaded with ATS score: ${resume.atsScore}%`,
          timestamp: resume.uploadedAt,
          score: resume.atsScore,
        });
      });
    }

    if (!type || type === "report") {
      const reports = await CareerReport.find({
        userId: user._id,
        createdAt: { $gte: startDate },
      })
        .sort({ createdAt: -1 })
        .lean();

      reports.forEach((report) => {
        historyEntries.push({
          id: report._id.toString(),
          type: "report",
          title: report.title,
          description: truncateText(report.description || `${report.category} report`, 100),
          timestamp: report.createdAt,
          score: report.matchPercentage,
        });
      });
    }

    if (!type || type === "analysis") {
      const analyses = await ResumeAnalysis.find({
        userId: user._id,
        createdAt: { $gte: startDate },
      })
        .sort({ createdAt: -1 })
        .lean();

      analyses.forEach((analysis) => {
        const skills = analysis.skills as unknown as { name: string }[];
        const skillCount = skills?.length || 0;
        historyEntries.push({
          id: analysis._id.toString(),
          type: "analysis",
          title: `Resume Analysis - ${skillCount} skills detected`,
          description: `Analysis completed with ${analysis.strengths?.length || 0} strengths identified`,
          timestamp: analysis.createdAt,
          score: analysis.atsScore,
        });
      });
    }

    // Sort all entries by timestamp (most recent first)
    historyEntries.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply pagination
    const total = historyEntries.length;
    const startIndex = (page - 1) * limit;
    const paginatedEntries = historyEntries.slice(startIndex, startIndex + limit);

    // Transform to dashboard format
    const dashboardHistory: DashboardHistoryItem[] = paginatedEntries.map((entry) => ({
      id: entry.id,
      type: entry.type,
      title: entry.title,
      description: entry.description,
      timestamp: entry.timestamp.toISOString(),
      timestampFormatted: formatRelativeTime(entry.timestamp),
      score: entry.score,
    }));

    // Get activity summary
    const summary = {
      totalResumes: historyEntries.filter((e) => e.type === "resume").length,
      totalReports: historyEntries.filter((e) => e.type === "report").length,
      totalAnalyses: historyEntries.filter((e) => e.type === "analysis").length,
    };

    return NextResponse.json({
      success: true,
      data: dashboardHistory,
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("Dashboard history error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch history" },
      { status: 500 }
    );
  }
}
