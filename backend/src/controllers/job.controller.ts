import { Request, Response } from 'express';
import { jobService } from '../services/job.service';
import { sendResponse } from '../utils/apiResponse';

export class JobController {
  async createJob(req: Request, res: Response) {
    const job = await jobService.createJob(req.user!.userId, req.body);
    return sendResponse(res, 201, 'Job created successfully', job);
  }

  async updateJob(req: Request, res: Response) {
    const job = await jobService.updateJob(req.params.id, req.user!.userId, req.body);
    return sendResponse(res, 200, 'Job updated successfully', job);
  }

  async deleteJob(req: Request, res: Response) {
    await jobService.deleteJob(req.params.id, req.user!.userId);
    return sendResponse(res, 200, 'Job deleted successfully');
  }

  async closeJob(req: Request, res: Response) {
    const job = await jobService.closeJob(req.params.id, req.user!.userId);
    return sendResponse(res, 200, 'Job closed successfully', job);
  }

  async getJobs(req: Request, res: Response) {
    const {
      search, jobType, workMode, experienceLevel, industry, category,
      city, country, salaryMin, salaryMax, skills, isFeatured,
      page, limit, sortBy, sortOrder,
    } = req.query;

    const result = await jobService.getJobs(
      {
        search: search as string,
        jobType: jobType as string,
        workMode: workMode as string,
        experienceLevel: experienceLevel as string,
        industry: industry as string,
        category: category as string,
        city: city as string,
        country: country as string,
        salaryMin: salaryMin ? Number(salaryMin) : undefined,
        salaryMax: salaryMax ? Number(salaryMax) : undefined,
        skills: skills ? (skills as string).split(',') : undefined,
        isFeatured: isFeatured === 'true' ? true : undefined,
      },
      {
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 20,
        sortBy: sortBy as string || 'postedAt',
        sortOrder: (sortOrder as 'asc' | 'desc') || 'desc',
      }
    );
    return sendResponse(res, 200, 'Jobs retrieved', result.jobs, result.meta);
  }

  async getJobById(req: Request, res: Response) {
    const result = await jobService.getJobById(req.params.id, req.user?.userId);
    return sendResponse(res, 200, 'Job retrieved', result);
  }

  async getFeaturedJobs(req: Request, res: Response) {
    const jobs = await jobService.getFeaturedJobs();
    return sendResponse(res, 200, 'Featured jobs retrieved', jobs);
  }

  async getTrendingJobs(req: Request, res: Response) {
    const jobs = await jobService.getTrendingJobs();
    return sendResponse(res, 200, 'Trending jobs retrieved', jobs);
  }

  async getMyJobs(req: Request, res: Response) {
    const jobs = await jobService.getEmployerJobs(req.user!.userId, req.query.status as string);
    return sendResponse(res, 200, 'Employer jobs retrieved', jobs);
  }
}

export const jobController = new JobController();
