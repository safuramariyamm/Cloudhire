import mongoose, { Document, Schema } from 'mongoose';

export type JobStatus = 'draft' | 'active' | 'paused' | 'closed' | 'expired';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'freelance' | 'internship';
export type WorkMode = 'remote' | 'onsite' | 'hybrid';
export type ExperienceLevel = 'fresher' | 'junior' | 'mid' | 'senior' | 'lead' | 'manager' | 'executive';

export interface IJob extends Document {
  _id: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  skills: string[];
  jobType: JobType;
  workMode: WorkMode;
  experienceLevel: ExperienceLevel;
  experienceMin: number;
  experienceMax: number;
  salary: {
    min?: number;
    max?: number;
    currency: string;
    period: 'yearly' | 'monthly';
    isDisclosed: boolean;
  };
  location: {
    city?: string;
    state?: string;
    country: string;
  };
  industry: string;
  category: string;
  tags: string[];
  status: JobStatus;
  isFeatured: boolean;
  isTrending: boolean;
  isUrgent: boolean;
  applicationDeadline?: Date;
  maxApplications?: number;
  totalApplications: number;
  views: number;
  postedAt: Date;
  closedAt?: Date;
  benefits?: string[];
  perks?: string[];
  screeningQuestions?: { question: string; isRequired: boolean }[];
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    employerId: {
      type: Schema.Types.ObjectId,
      ref: 'Employer',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 200,
      index: true,
    },
    slug: { type: String, unique: true, index: true },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      maxlength: 10000,
    },
    requirements: [String],
    responsibilities: [String],
    skills: {
      type: [String],
      required: true,
      index: true,
    },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'freelance', 'internship'],
      required: true,
      index: true,
    },
    workMode: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid'],
      required: true,
      index: true,
    },
    experienceLevel: {
      type: String,
      enum: ['fresher', 'junior', 'mid', 'senior', 'lead', 'manager', 'executive'],
      required: true,
    },
    experienceMin: { type: Number, default: 0, min: 0 },
    experienceMax: { type: Number, default: 0 },
    salary: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'INR' },
      period: { type: String, enum: ['yearly', 'monthly'], default: 'yearly' },
      isDisclosed: { type: Boolean, default: true },
    },
    location: {
      city: String,
      state: String,
      country: { type: String, default: 'India' },
    },
    industry: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    tags: [String],
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'closed', 'expired'],
      default: 'active',
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false },
    isUrgent: { type: Boolean, default: false },
    applicationDeadline: Date,
    maxApplications: Number,
    totalApplications: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    postedAt: { type: Date, default: Date.now },
    closedAt: Date,
    benefits: [String],
    perks: [String],
    screeningQuestions: [
      {
        question: String,
        isRequired: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

// Pre-save: generate slug
JobSchema.pre('save', function (next) {
  if (this.isModified('title') && !this.slug) {
    this.slug =
      this.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now();
  }
  next();
});

// Text search index
JobSchema.index({ title: 'text', description: 'text', skills: 'text', tags: 'text' });
JobSchema.index({ 'location.city': 1, status: 1 });
JobSchema.index({ industry: 1, category: 1 });
JobSchema.index({ postedAt: -1 });
JobSchema.index({ isFeatured: 1, status: 1 });

export const Job = mongoose.model<IJob>('Job', JobSchema);
