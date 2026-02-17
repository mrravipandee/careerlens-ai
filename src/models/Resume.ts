import mongoose, { Schema, Model, Document } from "mongoose";

// Resume document interface
export interface IResume {
  userId: mongoose.Types.ObjectId;
  fileName: string;
  fileUrl?: string;
  atsScore: number;
  uploadedAt: Date;
  lastAnalyzed?: Date;
  size: number; // in bytes
  fileType: string;
  isStarred: boolean;
}

export interface IResumeDocument extends IResume, Document {
  createdAt: Date;
  updatedAt: Date;
}

// Resume methods interface
export interface IResumeMethods {
  getSizeFormatted(): string;
}

export interface IResumeModel extends Model<IResumeDocument, object, IResumeMethods> {
  findByUserId(userId: string | mongoose.Types.ObjectId): Promise<IResumeDocument[]>;
  getRecentByUserId(userId: string | mongoose.Types.ObjectId, limit?: number): Promise<IResumeDocument[]>;
}

const ResumeSchema = new Schema<IResumeDocument, IResumeModel, IResumeMethods>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: [true, "File name is required"],
      trim: true,
    },
    fileUrl: {
      type: String,
      trim: true,
    },
    atsScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    lastAnalyzed: {
      type: Date,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    fileType: {
      type: String,
      default: "PDF",
      enum: ["PDF", "DOCX", "DOC", "TXT"],
    },
    isStarred: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
ResumeSchema.index({ userId: 1, uploadedAt: -1 });
ResumeSchema.index({ userId: 1, isStarred: -1 });

// Instance method to get formatted size
ResumeSchema.methods.getSizeFormatted = function (): string {
  const bytes = this.size;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Static method to find resumes by user ID
ResumeSchema.statics.findByUserId = function (
  userId: string | mongoose.Types.ObjectId
): Promise<IResumeDocument[]> {
  return this.find({ userId }).sort({ uploadedAt: -1 }).lean();
};

// Static method to get recent resumes
ResumeSchema.statics.getRecentByUserId = function (
  userId: string | mongoose.Types.ObjectId,
  limit: number = 5
): Promise<IResumeDocument[]> {
  return this.find({ userId }).sort({ uploadedAt: -1 }).limit(limit).lean();
};

const Resume: IResumeModel =
  (mongoose.models.Resume as IResumeModel) ||
  mongoose.model<IResumeDocument, IResumeModel>("Resume", ResumeSchema);

export default Resume;
