import mongoose, { Schema, Model, Document } from "mongoose";

// Skill analysis interface
export interface ISkillAnalysis {
  found: string[];
  missing: string[];
}

// Course recommendation interface
export interface ICourseRecommendation {
  title: string;
  platform: string;
  skill: string;
  url?: string;
  duration?: string;
  level: "beginner" | "intermediate" | "advanced";
}

// Career gap interface
export interface ICareerGap {
  type: "employment" | "skill" | "education";
  description: string;
  severity: "low" | "medium" | "high";
  suggestion: string;
}

// Job match interface
export interface IJobMatch {
  title: string;
  industry: string;
  match: number;
  salary?: string;
  location?: string;
  growth?: string;
}

// Strength interface
export interface IStrength {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
}

// Improvement interface
export interface IImprovement {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  action: string;
}

// Main resume analysis document interface
export interface IResumeAnalysis {
  userId: mongoose.Types.ObjectId;
  fileName: string;
  targetJobRole: string;
  overallScore: number;
  atsScore: number;
  skills: ISkillAnalysis;
  strengths: IStrength[];
  improvements: IImprovement[];
  jobMatches: IJobMatch[];
  courseRecommendations: ICourseRecommendation[];
  careerGaps: ICareerGap[];
  education: string;
  experienceYears: number;
  wordCount?: number;
  summary?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IResumeAnalysisDocument extends IResumeAnalysis, Document {}

const CourseRecommendationSchema = new Schema({
  title: { type: String, required: true },
  platform: { type: String, required: true },
  skill: { type: String, required: true },
  url: { type: String },
  duration: { type: String },
  level: { 
    type: String, 
    enum: ["beginner", "intermediate", "advanced"],
    default: "beginner"
  },
}, { _id: false });

const CareerGapSchema = new Schema({
  type: { 
    type: String, 
    enum: ["employment", "skill", "education"],
    required: true 
  },
  description: { type: String, required: true },
  severity: { 
    type: String, 
    enum: ["low", "medium", "high"],
    default: "medium"
  },
  suggestion: { type: String, required: true },
}, { _id: false });

const JobMatchSchema = new Schema({
  title: { type: String, required: true },
  industry: { type: String, required: true },
  match: { type: Number, required: true, min: 0, max: 100 },
  salary: { type: String },
  location: { type: String },
  growth: { type: String },
}, { _id: false });

const StrengthSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  impact: { 
    type: String, 
    enum: ["high", "medium", "low"],
    default: "medium"
  },
}, { _id: false });

const ImprovementSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  impact: { 
    type: String, 
    enum: ["high", "medium", "low"],
    default: "medium"
  },
  action: { type: String, required: true },
}, { _id: false });

const ResumeAnalysisSchema = new Schema<IResumeAnalysisDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    targetJobRole: {
      type: String,
      required: true,
      default: "General",
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    skills: {
      found: [{ type: String }],
      missing: [{ type: String }],
    },
    strengths: [StrengthSchema],
    improvements: [ImprovementSchema],
    jobMatches: [JobMatchSchema],
    courseRecommendations: [CourseRecommendationSchema],
    careerGaps: [CareerGapSchema],
    education: {
      type: String,
      default: "",
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },
    wordCount: {
      type: Number,
      min: 0,
    },
    summary: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
ResumeAnalysisSchema.index({ userId: 1, createdAt: -1 });

const ResumeAnalysis: Model<IResumeAnalysisDocument> =
  mongoose.models.ResumeAnalysis ||
  mongoose.model<IResumeAnalysisDocument>("ResumeAnalysis", ResumeAnalysisSchema);

export default ResumeAnalysis;
