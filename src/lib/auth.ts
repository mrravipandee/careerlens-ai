import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { JWTPayload, UserPayload } from "@/types/auth";

const JWT_SECRET = process.env.JWT_SECRET!;
const COOKIE_NAME = process.env.COOKIE_NAME || "career-lens-token";

// JWT expiration in seconds (7 days default)
const JWT_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7;

if (!JWT_SECRET) {
  throw new Error("Please define the JWT_SECRET environment variable");
}

/**
 * Generate JWT token
 */
export function generateToken(userId: string, email: string): string {
  const payload: JWTPayload = {
    userId,
    email,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN_SECONDS,
  });
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Set auth cookie
 */
export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

/**
 * Clear auth cookie
 */
export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

/**
 * Get token from cookies
 */
export async function getTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME);
  return token?.value || null;
}

/**
 * Strip sensitive data from user object
 */
export function sanitizeUser(user: {
  _id: { toString(): string };
  name: string;
  email: string;
  plan: "free" | "premium";
  resumesUploaded: number;
  createdAt: Date;
  updatedAt: Date;
}): UserPayload {
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    plan: user.plan,
    resumesUploaded: user.resumesUploaded,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function isValidPassword(password: string): {
  valid: boolean;
  message: string;
} {
  if (password.length < 6) {
    return {
      valid: false,
      message: "Password must be at least 6 characters long",
    };
  }

  return { valid: true, message: "" };
}
