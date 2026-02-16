import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/auth";
import { AuthResponse } from "@/types/auth";

export async function POST(): Promise<NextResponse<AuthResponse>> {
  try {
    // Clear the auth cookie
    await clearAuthCookie();

    return NextResponse.json(
      {
        success: true,
        message: "Logged out successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "An error occurred during logout",
      },
      { status: 500 }
    );
  }
}
