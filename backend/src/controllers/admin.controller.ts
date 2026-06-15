import { Request, Response } from 'express';
import { User } from '../models/User';
import { Job } from '../models/Job';
import { Application } from '../models/Application';
import { Employer } from '../models/Employer';
import { Candidate } from '../models/Candidate';
import { sendResponse } from '../utils/apiResponse';
import { NotFoundError } from '../utils/AppError';
import { logger } from '../utils/logger';

export class AdminController {
  async getDashboard(_req: Request, res: Response) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers, newUsers, totalJobs, activeJobs,
      totalApplications, totalEmployers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      Application.countDocuments(),
      Employer.countDocuments(),
    ]);

    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('firstName lastName email role createdAt isActive');

    return sendResponse(res, 200, 'Admin dashboard retrieved', {
      stats: { totalUsers, newUsers, totalJobs, activeJobs, totalApplications, totalEmployers },
      usersByRole,
      recentUsers,
    });
  }

  async getUsers(req: Request, res: Response) {
    const { page = 1, limit = 20, role, search, isActive } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query: Record<string, unknown> = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { email: new RegExp(search as string, 'i') },
        { firstName: new RegExp(search as string, 'i') },
        { lastName: new RegExp(search as string, 'i') },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      User.countDocuments(query),
    ]);

    return sendResponse(res, 200, 'Users retrieved', users, {
      page: Number(page), limit: Number(limit), total,
      totalPages: Math.ceil(total / Number(limit)),
    });
  }

  async suspendUser(req: Request, res: Response) {
    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isSuspended: true, suspendReason: reason, refreshTokens: [] },
      { new: true }
    );
    if (!user) throw new NotFoundError('User not found');
    logger.info(`User suspended: ${user.email} by admin`);
    return sendResponse(res, 200, 'User suspended', user);
  }

  async activateUser(req: Request, res: Response) {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isSuspended: false, isActive: true, suspendReason: undefined },
      { new: true }
    );
    if (!user) throw new NotFoundError('User not found');
    logger.info(`User activated: ${user.email} by admin`);
    return sendResponse(res, 200, 'User activated', user);
  }

  async verifyEmployer(req: Request, res: Response) {
    const employer = await Employer.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    );
    if (!employer) throw new NotFoundError('Employer not found');
    return sendResponse(res, 200, 'Employer verified', employer);
  }

  async featureJob(req: Request, res: Response) {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { isFeatured: req.body.isFeatured },
      { new: true }
    );
    if (!job) throw new NotFoundError('Job not found');
    return sendResponse(res, 200, 'Job feature status updated', job);
  }

  async deleteJob(req: Request, res: Response) {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) throw new NotFoundError('Job not found');
    logger.info(`Job deleted by admin: ${req.params.id}`);
    return sendResponse(res, 200, 'Job deleted');
  }

  async getPlatformAnalytics(_req: Request, res: Response) {
    const [monthlyUsers, topIndustries, topCompanies] = await Promise.all([
      User.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 12 },
      ]),
      Job.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$industry', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Employer.find()
        .sort({ activeJobsCount: -1 })
        .limit(10)
        .select('companyName activeJobsCount isVerified')
        .lean(),
    ]);

    return sendResponse(res, 200, 'Platform analytics retrieved', {
      monthlyUsers, topIndustries, topCompanies,
    });
  }
}

export const adminController = new AdminController();
