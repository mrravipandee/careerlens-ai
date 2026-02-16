import { Types } from "mongoose";

export type PlanType = "free" | "premium";

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  plan: PlanType;
  resumesUploaded: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface UserPayload {
  _id: string;
  name: string;
  email: string;
  plan: PlanType;
  resumesUploaded: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: UserPayload;
}
