import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Resume, { IResumeDocument } from "@/models/Resume";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import { DashboardResume, formatRelativeTime, formatFileSize } from "@/lib/dashboard-helpers";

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

    // Get query params for pagination and filtering
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const starred = searchParams.get("starred");
    const sortBy = searchParams.get("sortBy") || "uploadedAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    // Build query
    const query: Record<string, unknown> = { userId: user._id };
    if (starred === "true") {
      query.isStarred = true;
    }

    // Build sort object
    const sort: Record<string, 1 | -1> = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    // Get total count for pagination
    const total = await Resume.countDocuments(query);

    // Get paginated resumes
    const resumes = await Resume.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<IResumeDocument[]>();

    // Transform to dashboard format
    const dashboardResumes: DashboardResume[] = resumes.map((resume) => ({
      id: resume._id.toString(),
      fileName: resume.fileName,
      uploadedAt: resume.uploadedAt.toISOString(),
      uploadedAtFormatted: formatRelativeTime(resume.uploadedAt),
      atsScore: resume.atsScore,
      size: formatFileSize(resume.size),
      fileType: resume.fileType,
      isStarred: resume.isStarred,
    }));

    return NextResponse.json({
      success: true,
      data: dashboardResumes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("Dashboard resumes error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch resumes" },
      { status: 500 }
    );
  }
}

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

    const body = await request.json();
    const { fileName, fileUrl, atsScore, size, fileType } = body;

    if (!fileName || size === undefined) {
      return NextResponse.json(
        { success: false, error: "fileName and size are required" },
        { status: 400 }
      );
    }

    const resume = await Resume.create({
      userId: user._id,
      fileName,
      fileUrl,
      atsScore: atsScore || 0,
      size,
      fileType: fileType || "PDF",
      uploadedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      data: {
        id: resume._id.toString(),
        fileName: resume.fileName,
        uploadedAt: resume.uploadedAt.toISOString(),
        uploadedAtFormatted: formatRelativeTime(resume.uploadedAt),
        atsScore: resume.atsScore,
        size: formatFileSize(resume.size),
        fileType: resume.fileType,
        isStarred: resume.isStarred,
      },
    });
  } catch (error) {
    console.error("Create resume error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create resume record" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    const { id, isStarred, atsScore } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Resume ID is required" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (isStarred !== undefined) updateData.isStarred = isStarred;
    if (atsScore !== undefined) updateData.atsScore = atsScore;

    const resume = await Resume.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: updateData },
      { new: true }
    );

    if (!resume) {
      return NextResponse.json(
        { success: false, error: "Resume not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: resume._id.toString(),
        fileName: resume.fileName,
        isStarred: resume.isStarred,
        atsScore: resume.atsScore,
      },
    });
  } catch (error) {
    console.error("Update resume error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update resume" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Resume ID is required" },
        { status: 400 }
      );
    }

    const result = await Resume.deleteOne({ _id: id, userId: user._id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Resume not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Resume deleted successfully",
    });
  } catch (error) {
    console.error("Delete resume error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete resume" },
      { status: 500 }
    );
  }
}
