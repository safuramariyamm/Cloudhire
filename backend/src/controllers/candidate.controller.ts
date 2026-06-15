import { Request, Response } from 'express';
import { Candidate } from '../models/Candidate';
import { Job } from '../models/Job';
import { sendResponse } from '../utils/apiResponse';
import { NotFoundError } from '../utils/AppError';
import path from 'path';

export class CandidateController {
  async getProfile(req: Request, res: Response) {
    const userId = req.params.userId || req.user!.userId;
    const candidate = await Candidate.findOne({ userId }).populate('userId', 'firstName lastName email avatar phone');
    if (!candidate) throw new NotFoundError('Candidate profile not found');
    return sendResponse(res, 200, 'Profile retrieved', candidate);
  }

  async updateProfile(req: Request, res: Response) {
    const candidate = await Candidate.findOneAndUpdate(
      { userId: req.user!.userId },
      { ...req.body },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName email avatar phone');
    if (!candidate) throw new NotFoundError('Candidate profile not found');
    return sendResponse(res, 200, 'Profile updated', candidate);
  }

  async uploadResume(req: Request, res: Response) {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const resumeUrl = `/uploads/${req.file.filename}`;
    const candidate = await Candidate.findOneAndUpdate(
      { userId: req.user!.userId },
      {
        resume: {
          url: resumeUrl,
          filename: req.file.originalname,
          uploadedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!candidate) throw new NotFoundError('Candidate profile not found');
    return sendResponse(res, 200, 'Resume uploaded', { resumeUrl, filename: req.file.originalname });
  }

  async saveJob(req: Request, res: Response) {
    const candidate = await Candidate.findOneAndUpdate(
      { userId: req.user!.userId },
      { $addToSet: { savedJobs: req.params.jobId } },
      { new: true }
    );
    if (!candidate) throw new NotFoundError('Candidate profile not found');
    return sendResponse(res, 200, 'Job saved');
  }

  async unsaveJob(req: Request, res: Response) {
    const candidate = await Candidate.findOneAndUpdate(
      { userId: req.user!.userId },
      { $pull: { savedJobs: req.params.jobId } },
      { new: true }
    );
    if (!candidate) throw new NotFoundError('Candidate profile not found');
    return sendResponse(res, 200, 'Job removed from saved');
  }

  async getSavedJobs(req: Request, res: Response) {
    const candidate = await Candidate.findOne({ userId: req.user!.userId }).populate({
      path: 'savedJobs',
      match: { status: 'active' },
      populate: { path: 'employerId', select: 'companyName logo location' },
    });
    if (!candidate) throw new NotFoundError('Candidate profile not found');
    return sendResponse(res, 200, 'Saved jobs retrieved', candidate.savedJobs);
  }

  async getDashboard(req: Request, res: Response) {
    const { Application } = await import('../models/Application');
    const candidate = await Candidate.findOne({ userId: req.user!.userId });
    if (!candidate) throw new NotFoundError('Candidate profile not found');

    const [totalApplications, statusCounts, recentApplications] = await Promise.all([
      Application.countDocuments({ candidateId: candidate._id }),
      Application.aggregate([
        { $match: { candidateId: candidate._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.find({ candidateId: candidate._id })
        .populate({ path: 'jobId', select: 'title location', populate: { path: 'employerId', select: 'companyName logo' } })
        .sort({ appliedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return sendResponse(res, 200, 'Dashboard data retrieved', {
      totalApplications,
      savedJobsCount: candidate.savedJobs.length,
      profileCompleteness: candidate.profileCompleteness,
      statusBreakdown: statusCounts,
      recentApplications,
    });
  }
}

export const candidateController = new CandidateController();
