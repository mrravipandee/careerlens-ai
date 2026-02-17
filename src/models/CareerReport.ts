import mongoose, { Schema, Model, Document } from "mongoose";

// Career Report document interface
export interface ICareerReport {
  userId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  matchPercentage: number;
  category: string;
  skills: string[];
  recommendations: string[];
  isArchived: boolean;
  createdAt: Date;
}

export interface ICareerReportDocument extends ICareerReport, Document {
  updatedAt: Date;
}

export interface ICareerReportModel extends Model<ICareerReportDocument> {
  findByUserId(userId: string | mongoose.Types.ObjectId): Promise<ICareerReportDocument[]>;
  getRecentByUserId(userId: string | mongoose.Types.ObjectId, limit?: number): Promise<ICareerReportDocument[]>;
  getAverageMatchScore(userId: string | mongoose.Types.ObjectId): Promise<number>;
}

const CareerReportSchema = new Schema<ICareerReportDocument, ICareerReportModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Report title is required"],
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    matchPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    category: {
      type: String,
      default: "General",
      enum: ["Career Path", "Job Match", "Skill Assessment", "Industry Analysis", "General"],
    },
    skills: [{
      type: String,
      trim: true,
    }],
    recommendations: [{
      type: String,
      trim: true,
    }],
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
CareerReportSchema.index({ userId: 1, createdAt: -1 });
CareerReportSchema.index({ userId: 1, category: 1 });
CareerReportSchema.index({ userId: 1, isArchived: 1 });

// Static method to find reports by user ID
CareerReportSchema.statics.findByUserId = function (
  userId: string | mongoose.Types.ObjectId
): Promise<ICareerReportDocument[]> {
  return this.find({ userId, isArchived: false }).sort({ createdAt: -1 }).lean();
};

// Static method to get recent reports
CareerReportSchema.statics.getRecentByUserId = function (
  userId: string | mongoose.Types.ObjectId,
  limit: number = 5
): Promise<ICareerReportDocument[]> {
  return this.find({ userId, isArchived: false }).sort({ createdAt: -1 }).limit(limit).lean();
};

// Static method to calculate average match score
CareerReportSchema.statics.getAverageMatchScore = async function (
  userId: string | mongoose.Types.ObjectId
): Promise<number> {
  const result = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId.toString()), isArchived: false } },
    { $group: { _id: null, averageScore: { $avg: "$matchPercentage" } } },
  ]);
  return result.length > 0 ? Math.round(result[0].averageScore) : 0;
};

const CareerReport: ICareerReportModel =
  (mongoose.models.CareerReport as ICareerReportModel) ||
  mongoose.model<ICareerReportDocument, ICareerReportModel>("CareerReport", CareerReportSchema);

export default CareerReport;
