import mongoose, { Document, Schema } from 'mongoose';

export interface IEmployer extends Document {
  userId: mongoose.Types.ObjectId;
  companyName: string;
  companySlug: string;
  logo?: string;
  coverImage?: string;
  description?: string;
  industry: string;
  companySize: '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1000+';
  founded?: number;
  website?: string;
  location: {
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    pincode?: string;
  };
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  };
  contactEmail?: string;
  contactPhone?: string;
  isVerified: boolean;
  verificationDocuments?: string[];
  rating?: number;
  totalReviews?: number;
  activeJobsCount: number;
  totalHires?: number;
  benefits?: string[];
  culture?: string;
  techStack?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const EmployerSchema = new Schema<IEmployer>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 200,
      index: true,
    },
    companySlug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    logo: String,
    coverImage: String,
    description: { type: String, maxlength: 5000 },
    industry: {
      type: String,
      required: true,
      index: true,
    },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
      required: true,
    },
    founded: Number,
    website: String,
    location: {
      address: String,
      city: String,
      state: String,
      country: { type: String, default: 'India' },
      pincode: String,
    },
    socialLinks: {
      linkedin: String,
      twitter: String,
      facebook: String,
    },
    contactEmail: String,
    contactPhone: String,
    isVerified: { type: Boolean, default: false },
    verificationDocuments: [String],
    rating: { type: Number, min: 0, max: 5, default: 0 },
    totalReviews: { type: Number, default: 0 },
    activeJobsCount: { type: Number, default: 0 },
    totalHires: { type: Number, default: 0 },
    benefits: [String],
    culture: String,
    techStack: [String],
  },
  { timestamps: true }
);

// Pre-save: generate slug
EmployerSchema.pre('save', function (next) {
  if (this.isModified('companyName') && !this.companySlug) {
    this.companySlug =
      this.companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now();
  }
  next();
});

EmployerSchema.index({ companyName: 'text', description: 'text' });
EmployerSchema.index({ 'location.city': 1, industry: 1 });

export const Employer = mongoose.model<IEmployer>('Employer', EmployerSchema);
