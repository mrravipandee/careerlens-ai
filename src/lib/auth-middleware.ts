import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";
import { IUserDocument } from "@/types/auth";

const COOKIE_NAME = process.env.COOKIE_NAME || "career-lens-token";

export interface AuthenticatedRequest extends NextRequest {
  user?: IUserDocument;
}

/**
 * Get authenticated user from request
 * Use this in protected API route handlers
 */
export async function getAuthenticatedUser(
  request?: NextRequest
): Promise<IUserDocument | null> {
  try {
    let token: string | undefined;

    // Try to get token from request cookies first (for middleware-aware requests)
    if (request) {
      token = request.cookies.get(COOKIE_NAME)?.value;
    }

    // Fallback to cookies() for server components
    if (!token) {
      const cookieStore = await cookies();
      token = cookieStore.get(COOKIE_NAME)?.value;
    }

    if (!token) {
      return null;
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return null;
    }

    await connectDB();
    const user = await User.findById(decoded.userId);

    return user;
  } catch (error) {
    console.error("Error getting authenticated user:", error);
    return null;
  }
}

/**
 * Require authentication - throws if not authenticated
 * Use this in protected API route handlers
 */
export async function requireAuth(
  request?: NextRequest
): Promise<IUserDocument> {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    throw new AuthenticationError("Authentication required");
  }

  return user;
}

/**
 * Custom authentication error
 */
export class AuthenticationError extends Error {
  constructor(message: string = "Authentication required") {
    super(message);
    this.name = "AuthenticationError";
  }
}

/**
 * Check if error is an authentication error
 */
export function isAuthError(error: unknown): error is AuthenticationError {
  return error instanceof AuthenticationError;
}
