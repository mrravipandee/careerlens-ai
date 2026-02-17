import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CareerReport, { ICareerReportDocument } from "@/models/CareerReport";
import { getAuthenticatedUser } from "@/lib/auth-middleware";
import { DashboardReport, formatRelativeTime } from "@/lib/dashboard-helpers";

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
    const category = searchParams.get("category");
    const includeArchived = searchParams.get("includeArchived") === "true";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    // Build query
    const query: Record<string, unknown> = { userId: user._id };
    if (!includeArchived) {
      query.isArchived = false;
    }
    if (category) {
      query.category = category;
    }

    // Build sort object
    const sort: Record<string, 1 | -1> = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    // Get total count for pagination
    const total = await CareerReport.countDocuments(query);

    // Get paginated reports
    const reports = await CareerReport.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<ICareerReportDocument[]>();

    // Transform to dashboard format
    const dashboardReports: DashboardReport[] = reports.map((report) => ({
      id: report._id.toString(),
      title: report.title,
      description: report.description,
      matchPercentage: report.matchPercentage,
      category: report.category,
      createdAt: report.createdAt.toISOString(),
      createdAtFormatted: formatRelativeTime(report.createdAt),
      skills: report.skills,
    }));

    // Get categories for filtering
    const categories = await CareerReport.distinct("category", { userId: user._id });

    return NextResponse.json({
      success: true,
      data: dashboardReports,
      categories,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("Dashboard reports error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch reports" },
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
    const { title, description, matchPercentage, category, skills, recommendations } = body;

    if (!title || matchPercentage === undefined) {
      return NextResponse.json(
        { success: false, error: "Title and matchPercentage are required" },
        { status: 400 }
      );
    }

    const report = await CareerReport.create({
      userId: user._id,
      title,
      description: description || "",
      matchPercentage,
      category: category || "General",
      skills: skills || [],
      recommendations: recommendations || [],
    });

    return NextResponse.json({
      success: true,
      data: {
        id: report._id.toString(),
        title: report.title,
        description: report.description,
        matchPercentage: report.matchPercentage,
        category: report.category,
        createdAt: report.createdAt.toISOString(),
        createdAtFormatted: formatRelativeTime(report.createdAt),
        skills: report.skills,
      },
    });
  } catch (error) {
    console.error("Create report error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create report" },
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
    const { id, isArchived, title, description } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Report ID is required" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (isArchived !== undefined) updateData.isArchived = isArchived;
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;

    const report = await CareerReport.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: updateData },
      { new: true }
    );

    if (!report) {
      return NextResponse.json(
        { success: false, error: "Report not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: report._id.toString(),
        title: report.title,
        description: report.description,
        isArchived: report.isArchived,
      },
    });
  } catch (error) {
    console.error("Update report error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update report" },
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
        { success: false, error: "Report ID is required" },
        { status: 400 }
      );
    }

    const result = await CareerReport.deleteOne({ _id: id, userId: user._id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Report not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Report deleted successfully",
    });
  } catch (error) {
    console.error("Delete report error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete report" },
      { status: 500 }
    );
  }
}
