import { Application, ApplicationStatus } from '../models/Application';
import { Job } from '../models/Job';
import { Candidate } from '../models/Candidate';
import { Employer } from '../models/Employer';
import { User } from '../models/User';
import { Notification } from '../models/Notification';
import { NotFoundError, AppError, ConflictError } from '../utils/AppError';
import { sendEmail, emailTemplates } from '../utils/email';
import { logger } from '../utils/logger';

export class ApplicationService {
  async applyToJob(userId: string, jobId: string, data: { coverLetter?: string; answers?: { question: string; answer: string }[] }) {
    const candidate = await Candidate.findOne({ userId });
    if (!candidate) throw new NotFoundError('Candidate profile not found');
    if (!candidate.resume?.url) throw new AppError('Please upload your resume before applying', 400);

    const job = await Job.findById(jobId).populate('employerId');
    if (!job || job.status !== 'active') throw new NotFoundError('Job not found or no longer active');

    // Check application deadline
    if (job.applicationDeadline && job.applicationDeadline < new Date()) {
      throw new AppError('Application deadline has passed', 400);
    }

    // Check if already applied
    const existing = await Application.findOne({ candidateId: candidate._id, jobId });
    if (existing) throw new ConflictError('You have already applied to this job');

    // Check max applications
    if (job.maxApplications && job.totalApplications >= job.maxApplications) {
      throw new AppError('This job has reached its maximum number of applications', 400);
    }

    const application = await Application.create({
      candidateId: candidate._id,
      jobId,
      employerId: job.employerId,
      coverLetter: data.coverLetter,
      resumeUrl: candidate.resume.url,
      resumeFilename: candidate.resume.filename,
      answers: data.answers,
      statusHistory: [{ status: 'pending', changedAt: new Date() }],
    });

    // Increment application count
    await Job.findByIdAndUpdate(jobId, { $inc: { totalApplications: 1 } });

    // Notify employer
    const employer = job.employerId as unknown as { userId: string; companyName: string };
    await Notification.create({
      userId: employer.userId,
      type: 'application_received',
      title: 'New Application',
      message: `New application received for ${job.title}`,
      link: `/employer/applications/${application._id}`,
    });

    // Send confirmation email to candidate
    const user = await User.findById(userId);
    if (user) {
      await sendEmail({
        to: user.email,
        ...emailTemplates.applicationReceived(user.firstName, job.title, (employer as unknown as { companyName: string }).companyName || 'Company'),
      });
    }

    logger.info(`Application submitted: job=${jobId}, candidate=${candidate._id}`);
    return application;
  }

  async withdrawApplication(userId: string, applicationId: string) {
    const candidate = await Candidate.findOne({ userId });
    if (!candidate) throw new NotFoundError('Candidate profile not found');

    const application = await Application.findOne({
      _id: applicationId,
      candidateId: candidate._id,
    });
    if (!application) throw new NotFoundError('Application not found');

    const nonWithdrawableStatuses = ['selected', 'offer_accepted', 'rejected'];
    if (nonWithdrawableStatuses.includes(application.status)) {
      throw new AppError('Cannot withdraw application at this stage', 400);
    }

    application.status = 'withdrawn';
    application.statusHistory.push({ status: 'withdrawn', changedAt: new Date(), changedBy: candidate._id });
    await application.save();

    await Job.findByIdAndUpdate(application.jobId, { $inc: { totalApplications: -1 } });
    return application;
  }

  async updateApplicationStatus(
    employerUserId: string,
    applicationId: string,
    status: ApplicationStatus,
    note?: string
  ) {
    const employer = await Employer.findOne({ userId: employerUserId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const application = await Application.findOne({
      _id: applicationId,
      employerId: employer._id,
    }).populate('candidateId');
    if (!application) throw new NotFoundError('Application not found');

    const previousStatus = application.status;
    application.status = status;
    application.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: employer._id,
      note,
    });
    await application.save();

    // Notify candidate
    const candidate = application.candidateId as unknown as { userId: string };
    await Notification.create({
      userId: candidate.userId,
      type: 'application_status',
      title: 'Application Update',
      message: `Your application status has been updated to: ${status.replace(/_/g, ' ')}`,
      link: `/candidate/applications/${applicationId}`,
    });

    // Send email
    const job = await Job.findById(application.jobId);
    const user = await User.findById(candidate.userId);
    if (user && job) {
      await sendEmail({
        to: user.email,
        ...emailTemplates.applicationStatusUpdate(user.firstName, job.title, status.replace(/_/g, ' ')),
      });
    }

    logger.info(`Application status updated: ${applicationId} -> ${status}`);
    return application;
  }

  async getCandidateApplications(userId: string, status?: string) {
    const candidate = await Candidate.findOne({ userId });
    if (!candidate) throw new NotFoundError('Candidate profile not found');

    const query: Record<string, unknown> = { candidateId: candidate._id };
    if (status) query.status = status;

    return Application.find(query)
      .populate({ path: 'jobId', select: 'title location jobType workMode status', populate: { path: 'employerId', select: 'companyName logo' } })
      .sort({ appliedAt: -1 })
      .lean();
  }

  async getEmployerApplications(
    employerUserId: string,
    jobId?: string,
    status?: string,
    page = 1,
    limit = 20
  ) {
    const employer = await Employer.findOne({ userId: employerUserId });
    if (!employer) throw new NotFoundError('Employer profile not found');

    const query: Record<string, unknown> = { employerId: employer._id };
    if (jobId) query.jobId = jobId;
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate({ path: 'candidateId', select: 'userId skills totalExperience resume location', populate: { path: 'userId', select: 'firstName lastName email avatar' } })
        .populate('jobId', 'title')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.countDocuments(query),
    ]);

    return { applications, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
}

export const applicationService = new ApplicationService();
