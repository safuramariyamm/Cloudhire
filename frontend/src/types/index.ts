// ─── User Types ───────────────────────────────────────────────────────────────

export type UserRole = 'candidate' | 'employer' | 'admin';

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  isSuspended: boolean;
  lastLogin?: string;
  createdAt: string;
}

// ─── Candidate Types ──────────────────────────────────────────────────────────

export interface Experience {
  _id?: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
}

export interface Education {
  _id?: string;
  degree: string;
  institution: string;
  field: string;
  startDate: string;
  endDate?: string;
  grade?: string;
}

export interface Candidate {
  _id: string;
  userId: User;
  headline?: string;
  bio?: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  resume?: {
    url: string;
    filename: string;
    uploadedAt: string;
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
    jobType: string[];
    workMode: string[];
    industries: string[];
  };
  noticePeriod?: number;
  totalExperience?: number;
  profileCompleteness: number;
  isOpenToWork: boolean;
  savedJobs: string[];
}

// ─── Employer Types ───────────────────────────────────────────────────────────

export interface Employer {
  _id: string;
  userId: User;
  companyName: string;
  companySlug: string;
  logo?: string;
  coverImage?: string;
  description?: string;
  industry: string;
  companySize: string;
  founded?: number;
  website?: string;
  location: {
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
  };
  contactEmail?: string;
  isVerified: boolean;
  rating?: number;
  activeJobsCount: number;
  benefits?: string[];
  techStack?: string[];
}

// ─── Job Types ────────────────────────────────────────────────────────────────

export type JobStatus = 'draft' | 'active' | 'paused' | 'closed' | 'expired';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'freelance' | 'internship';
export type WorkMode = 'remote' | 'onsite' | 'hybrid';
export type ExperienceLevel = 'fresher' | 'junior' | 'mid' | 'senior' | 'lead' | 'manager' | 'executive';

export interface Job {
  _id: string;
  employerId: Employer;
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
    period: string;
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
  applicationDeadline?: string;
  totalApplications: number;
  views: number;
  postedAt: string;
  benefits?: string[];
  perks?: string[];
}

// ─── Application Types ────────────────────────────────────────────────────────

export type ApplicationStatus =
  | 'pending' | 'reviewed' | 'shortlisted' | 'interview_scheduled'
  | 'interview_completed' | 'selected' | 'rejected' | 'withdrawn'
  | 'offer_made' | 'offer_accepted' | 'offer_declined';

export interface Application {
  _id: string;
  candidateId: Candidate;
  jobId: Job;
  employerId: string;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl?: string;
  statusHistory: {
    status: ApplicationStatus;
    changedAt: string;
    note?: string;
  }[];
  appliedAt: string;
  isViewed: boolean;
}

// ─── API Types ────────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'candidate' | 'employer';
  companyName?: string;
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface JobFilters {
  search?: string;
  jobType?: string;
  workMode?: string;
  experienceLevel?: string;
  industry?: string;
  category?: string;
  city?: string;
  salaryMin?: number;
  salaryMax?: number;
  skills?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
