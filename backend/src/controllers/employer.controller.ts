import { Request, Response } from 'express';
import { Employer } from '../models/Employer';
import { Job } from '../models/Job';
import { Application } from '../models/Application';
import { sendResponse } from '../utils/apiResponse';
import { NotFoundError } from '../utils/AppError';

export class EmployerController {
  async getProfile(req: Request, res: Response) {
    const query = req.params.slug
      ? { companySlug: req.params.slug }
      : { userId: req.user!.userId };
    const employer = await Employer.findOne(query).populate('userId', 'firstName lastName email phone');
    if (!employer) throw new NotFoundError('Employer profile not found');
    return sendResponse(res, 200, 'Profile retrieved', employer);
  }

  async updateProfile(req: Request, res: Response) {
    const employer = await Employer.findOneAndUpdate(
      { userId: req.user!.userId },
      { ...req.body },
      { new: true, runValidators: true }
    );
    if (!employer) throw new NotFoundError('Employer profile not found');
    return sendResponse(res, 200, 'Profile updated', employer);
  }

  async uploadLogo(req: Request, res: Response) {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const logoUrl = `/uploads/${req.file.filename}`;
    const employer = await Employer.findOneAndUpdate(
      { userId: req.user!.userId },
      { logo: logoUrl },
      { new: true }
    );
    if (!employer) throw new NotFoundError('Employer profile not found');
    return sendResponse(res, 200, 'Logo uploaded', { logoUrl });
  }

  async getDashboard(req: Request, res: Response) {
    const employer = await Employer.findOne({ userId: req.user!.userId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const [activeJobs, totalApplications, pendingApplications, recentApplications] = await Promise.all([
      Job.countDocuments({ employerId: employer._id, status: 'active' }),
      Application.countDocuments({ employerId: employer._id }),
      Application.countDocuments({ employerId: employer._id, status: 'pending' }),
      Application.find({ employerId: employer._id })
        .populate({ path: 'candidateId', select: 'userId skills', populate: { path: 'userId', select: 'firstName lastName avatar' } })
        .populate('jobId', 'title')
        .sort({ appliedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const statusBreakdown = await Application.aggregate([
      { $match: { employerId: employer._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    return sendResponse(res, 200, 'Dashboard retrieved', {
      activeJobs,
      totalApplications,
      pendingApplications,
      statusBreakdown,
      recentApplications,
    });
  }

  async getAnalytics(req: Request, res: Response) {
    const employer = await Employer.findOne({ userId: req.user!.userId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [topJobs, applicationTrend, conversionRate] = await Promise.all([
      Job.find({ employerId: employer._id, status: 'active' })
        .sort({ totalApplications: -1 })
        .limit(5)
        .select('title totalApplications views')
        .lean(),
      Application.aggregate([
        { $match: { employerId: employer._id, appliedAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$appliedAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Application.aggregate([
        { $match: { employerId: employer._id } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            shortlisted: { $sum: { $cond: [{ $in: ['$status', ['shortlisted', 'selected', 'offer_made', 'offer_accepted']] }, 1, 0] } },
          },
        },
      ]),
    ]);

    return sendResponse(res, 200, 'Analytics retrieved', {
      topJobs,
      applicationTrend,
      conversionRate: conversionRate[0] || { total: 0, shortlisted: 0 },
    });
  }
}

export const employerController = new EmployerController();
