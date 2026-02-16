import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import ResumeAnalysis from "@/models/ResumeAnalysis";

// GET - Fetch user's analysis history
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    await connectDB();

    const analyses = await ResumeAnalysis.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select({
        fileName: 1,
        targetJobRole: 1,
        overallScore: 1,
        atsScore: 1,
        createdAt: 1,
      });

    return NextResponse.json({
      success: true,
      data: analyses,
    });
  } catch (error) {
    console.error("Error fetching analysis history:", error);
    return NextResponse.json(
      { error: "Failed to fetch analysis history" },
      { status: 500 }
    );
  }
}
