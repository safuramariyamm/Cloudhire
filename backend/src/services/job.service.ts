import { Job, IJob } from '../models/Job';
import { Employer } from '../models/Employer';
import { Application } from '../models/Application';
import { NotFoundError, AuthorizationError, AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

interface JobFilters {
  search?: string;
  jobType?: string;
  workMode?: string;
  experienceLevel?: string;
  industry?: string;
  category?: string;
  city?: string;
  country?: string;
  salaryMin?: number;
  salaryMax?: number;
  skills?: string[];
  isFeatured?: boolean;
  status?: string;
}

interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class JobService {
  async createJob(employerId: string, data: Partial<IJob>) {
    const employer = await Employer.findOne({ userId: employerId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const job = await Job.create({ ...data, employerId: employer._id });

    // Update employer's active job count
    await Employer.findByIdAndUpdate(employer._id, { $inc: { activeJobsCount: 1 } });

    logger.info(`Job created: ${job.title} by employer ${employer.companyName}`);
    return job;
  }

  async updateJob(jobId: string, employerId: string, data: Partial<IJob>) {
    const employer = await Employer.findOne({ userId: employerId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const job = await Job.findOne({ _id: jobId, employerId: employer._id });
    if (!job) throw new NotFoundError('Job not found');
    if (job.status === 'closed') throw new AppError('Cannot update a closed job', 400);

    Object.assign(job, data);
    await job.save();
    return job;
  }

  async deleteJob(jobId: string, employerId: string) {
    const employer = await Employer.findOne({ userId: employerId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const job = await Job.findOneAndDelete({ _id: jobId, employerId: employer._id });
    if (!job) throw new NotFoundError('Job not found');

    await Employer.findByIdAndUpdate(employer._id, {
      $inc: { activeJobsCount: job.status === 'active' ? -1 : 0 },
    });
    logger.info(`Job deleted: ${jobId}`);
  }

  async closeJob(jobId: string, employerId: string) {
    const employer = await Employer.findOne({ userId: employerId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const job = await Job.findOneAndUpdate(
      { _id: jobId, employerId: employer._id },
      { status: 'closed', closedAt: new Date() },
      { new: true }
    );
    if (!job) throw new NotFoundError('Job not found');

    await Employer.findByIdAndUpdate(employer._id, { $inc: { activeJobsCount: -1 } });
    return job;
  }

  async getJobs(filters: JobFilters, pagination: PaginationOptions) {
    const { page = 1, limit = 20, sortBy = 'postedAt', sortOrder = 'desc' } = pagination;
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = { status: 'active' };

    if (filters.search) {
      query.$text = { $search: filters.search };
    }
    if (filters.jobType) query.jobType = filters.jobType;
    if (filters.workMode) query.workMode = filters.workMode;
    if (filters.experienceLevel) query.experienceLevel = filters.experienceLevel;
    if (filters.industry) query.industry = filters.industry;
    if (filters.category) query.category = filters.category;
    if (filters.city) query['location.city'] = new RegExp(filters.city, 'i');
    if (filters.country) query['location.country'] = filters.country;
    if (filters.isFeatured !== undefined) query.isFeatured = filters.isFeatured;
    if (filters.skills?.length) {
      query.skills = { $in: filters.skills };
    }
    if (filters.salaryMin || filters.salaryMax) {
      query['salary.isDisclosed'] = true;
      if (filters.salaryMin) query['salary.min'] = { $gte: filters.salaryMin };
      if (filters.salaryMax) query['salary.max'] = { $lte: filters.salaryMax };
    }

    const sortObj: Record<string, 1 | -1> = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('employerId', 'companyName logo location industry isVerified')
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean(),
      Job.countDocuments(query),
    ]);

    return {
      jobs,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getJobById(jobId: string, userId?: string) {
    const job = await Job.findById(jobId)
      .populate('employerId', 'companyName logo location industry companySize website description isVerified rating');

    if (!job || job.status === 'closed') throw new NotFoundError('Job not found');

    // Increment views (fire and forget)
    Job.findByIdAndUpdate(jobId, { $inc: { views: 1 } }).exec();

    // If user is logged in, check if already applied
    let hasApplied = false;
    if (userId) {
      const { Candidate } = await import('../models/Candidate');
      const candidate = await Candidate.findOne({ userId });
      if (candidate) {
        const application = await Application.findOne({
          candidateId: candidate._id,
          jobId,
        });
        hasApplied = !!application;
      }
    }

    return { job, hasApplied };
  }

  async getFeaturedJobs() {
    return Job.find({ status: 'active', isFeatured: true })
      .populate('employerId', 'companyName logo location isVerified')
      .sort({ postedAt: -1 })
      .limit(8)
      .lean();
  }

  async getTrendingJobs() {
    return Job.find({ status: 'active' })
      .populate('employerId', 'companyName logo location isVerified')
      .sort({ views: -1, totalApplications: -1 })
      .limit(10)
      .lean();
  }

  async getEmployerJobs(employerId: string, status?: string) {
    const employer = await Employer.findOne({ userId: employerId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const query: Record<string, unknown> = { employerId: employer._id };
    if (status) query.status = status;

    return Job.find(query).sort({ createdAt: -1 }).lean();
  }
}

export const jobService = new JobService();
