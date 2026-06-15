import mongoose, { Document, Schema } from 'mongoose';

export type ApplicationStatus =
  | 'pending'
  | 'reviewed'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'interview_completed'
  | 'selected'
  | 'rejected'
  | 'withdrawn'
  | 'offer_made'
  | 'offer_accepted'
  | 'offer_declined';

export interface IApplication extends Document {
  candidateId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl?: string;
  resumeFilename?: string;
  answers?: { question: string; answer: string }[];
  statusHistory: {
    status: ApplicationStatus;
    changedAt: Date;
    changedBy: mongoose.Types.ObjectId;
    note?: string;
  }[];
  employerNotes?: string;
  rating?: number;
  isViewed: boolean;
  viewedAt?: Date;
  appliedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true,
      index: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    employerId: {
      type: Schema.Types.ObjectId,
      ref: 'Employer',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        'pending', 'reviewed', 'shortlisted', 'interview_scheduled',
        'interview_completed', 'selected', 'rejected', 'withdrawn',
        'offer_made', 'offer_accepted', 'offer_declined',
      ],
      default: 'pending',
      index: true,
    },
    coverLetter: { type: String, maxlength: 5000 },
    resumeUrl: String,
    resumeFilename: String,
    answers: [
      {
        question: String,
        answer: String,
      },
    ],
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        note: String,
      },
    ],
    employerNotes: String,
    rating: { type: Number, min: 1, max: 5 },
    isViewed: { type: Boolean, default: false },
    viewedAt: Date,
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Unique: one application per candidate per job
ApplicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
ApplicationSchema.index({ employerId: 1, status: 1 });
ApplicationSchema.index({ appliedAt: -1 });

export const Application = mongoose.model<IApplication>('Application', ApplicationSchema);
