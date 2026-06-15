import mongoose, { Document, Schema } from 'mongoose';

interface IExperience {
  title: string;
  company: string;
  location?: string;
  startDate: Date;
  endDate?: Date;
  isCurrent: boolean;
  description?: string;
}

interface IEducation {
  degree: string;
  institution: string;
  field: string;
  startDate: Date;
  endDate?: Date;
  grade?: string;
}

export interface ICandidate extends Document {
  userId: mongoose.Types.ObjectId;
  headline?: string;
  bio?: string;
  skills: string[];
  experience: IExperience[];
  education: IEducation[];
  resume?: {
    url: string;
    filename: string;
    uploadedAt: Date;
    // Future: s3Key for AWS S3 integration
    s3Key?: string;
  };
  location?: {
    city?: string;
    state?: string;
    country?: string;
    isRemote: boolean;
  };
  socialLinks?: {
    linkedin?: string;
    github?: string;
    portfolio?: string;
    twitter?: string;
  };
  expectedSalary?: {
    min?: number;
    max?: number;
    currency: string;
    period: 'yearly' | 'monthly';
  };
  jobPreferences?: {
    jobType: ('full-time' | 'part-time' | 'contract' | 'freelance' | 'internship')[];
    workMode: ('remote' | 'onsite' | 'hybrid')[];
    industries: string[];
  };
  noticePeriod?: number; // days
  totalExperience?: number; // years
  profileCompleteness: number;
  isOpenToWork: boolean;
  savedJobs: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CandidateSchema = new Schema<ICandidate>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    headline: { type: String, maxlength: 200 },
    bio: { type: String, maxlength: 2000 },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    experience: [
      {
        title: { type: String, required: true },
        company: { type: String, required: true },
        location: String,
        startDate: { type: Date, required: true },
        endDate: Date,
        isCurrent: { type: Boolean, default: false },
        description: String,
      },
    ],
    education: [
      {
        degree: { type: String, required: true },
        institution: { type: String, required: true },
        field: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: Date,
        grade: String,
      },
    ],
    resume: {
      url: String,
      filename: String,
      uploadedAt: Date,
      s3Key: String,
    },
    location: {
      city: String,
      state: String,
      country: String,
      isRemote: { type: Boolean, default: false },
    },
    socialLinks: {
      linkedin: String,
      github: String,
      portfolio: String,
      twitter: String,
    },
    expectedSalary: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'INR' },
      period: { type: String, enum: ['yearly', 'monthly'], default: 'yearly' },
    },
    jobPreferences: {
      jobType: [{ type: String, enum: ['full-time', 'part-time', 'contract', 'freelance', 'internship'] }],
      workMode: [{ type: String, enum: ['remote', 'onsite', 'hybrid'] }],
      industries: [String],
    },
    noticePeriod: { type: Number, default: 0 },
    totalExperience: { type: Number, default: 0 },
    profileCompleteness: { type: Number, default: 0, min: 0, max: 100 },
    isOpenToWork: { type: Boolean, default: true },
    savedJobs: [{ type: Schema.Types.ObjectId, ref: 'Job' }],
  },
  { timestamps: true }
);

// Index for skill-based search
CandidateSchema.index({ skills: 1 });
CandidateSchema.index({ 'location.city': 1, 'location.country': 1 });
CandidateSchema.index({ isOpenToWork: 1 });

export const Candidate = mongoose.model<ICandidate>('Candidate', CandidateSchema);
