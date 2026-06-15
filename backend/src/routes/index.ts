import { Router } from 'express';
import { applicationController } from '../controllers/application.controller';
import { candidateController } from '../controllers/candidate.controller';
import { employerController } from '../controllers/employer.controller';
import { adminController } from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import { uploadResume, uploadLogo, uploadAvatar } from '../middleware/upload';

// ─── Application Routes ───────────────────────────────────────────────────────

export const applicationRouter = Router();

applicationRouter.post('/jobs/:jobId/apply', authenticate, authorize('candidate'), asyncHandler(applicationController.apply.bind(applicationController)));
applicationRouter.patch('/:id/withdraw', authenticate, authorize('candidate'), asyncHandler(applicationController.withdraw.bind(applicationController)));
applicationRouter.patch('/:id/status', authenticate, authorize('employer'), asyncHandler(applicationController.updateStatus.bind(applicationController)));
applicationRouter.get('/my', authenticate, authorize('candidate'), asyncHandler(applicationController.getMyCandidateApplications.bind(applicationController)));
applicationRouter.get('/employer', authenticate, authorize('employer'), asyncHandler(applicationController.getEmployerApplications.bind(applicationController)));

// ─── Candidate Routes ─────────────────────────────────────────────────────────

export const candidateRouter = Router();

candidateRouter.get('/profile', authenticate, authorize('candidate'), asyncHandler(candidateController.getProfile.bind(candidateController)));
candidateRouter.get('/profile/:userId', asyncHandler(candidateController.getProfile.bind(candidateController)));
candidateRouter.put('/profile', authenticate, authorize('candidate'), asyncHandler(candidateController.updateProfile.bind(candidateController)));
candidateRouter.post('/resume', authenticate, authorize('candidate'), uploadResume, asyncHandler(candidateController.uploadResume.bind(candidateController)));
candidateRouter.post('/saved-jobs/:jobId', authenticate, authorize('candidate'), asyncHandler(candidateController.saveJob.bind(candidateController)));
candidateRouter.delete('/saved-jobs/:jobId', authenticate, authorize('candidate'), asyncHandler(candidateController.unsaveJob.bind(candidateController)));
candidateRouter.get('/saved-jobs', authenticate, authorize('candidate'), asyncHandler(candidateController.getSavedJobs.bind(candidateController)));
candidateRouter.get('/dashboard', authenticate, authorize('candidate'), asyncHandler(candidateController.getDashboard.bind(candidateController)));

// ─── Employer Routes ──────────────────────────────────────────────────────────

export const employerRouter = Router();

employerRouter.get('/profile', authenticate, authorize('employer'), asyncHandler(employerController.getProfile.bind(employerController)));
employerRouter.get('/profile/:slug', asyncHandler(employerController.getProfile.bind(employerController)));
employerRouter.put('/profile', authenticate, authorize('employer'), asyncHandler(employerController.updateProfile.bind(employerController)));
employerRouter.post('/logo', authenticate, authorize('employer'), uploadLogo, asyncHandler(employerController.uploadLogo.bind(employerController)));
employerRouter.get('/dashboard', authenticate, authorize('employer'), asyncHandler(employerController.getDashboard.bind(employerController)));
employerRouter.get('/analytics', authenticate, authorize('employer'), asyncHandler(employerController.getAnalytics.bind(employerController)));

// ─── Admin Routes ─────────────────────────────────────────────────────────────

export const adminRouter = Router();

adminRouter.get('/dashboard', authenticate, authorize('admin'), asyncHandler(adminController.getDashboard.bind(adminController)));
adminRouter.get('/users', authenticate, authorize('admin'), asyncHandler(adminController.getUsers.bind(adminController)));
adminRouter.patch('/users/:id/suspend', authenticate, authorize('admin'), asyncHandler(adminController.suspendUser.bind(adminController)));
adminRouter.patch('/users/:id/activate', authenticate, authorize('admin'), asyncHandler(adminController.activateUser.bind(adminController)));
adminRouter.patch('/employers/:id/verify', authenticate, authorize('admin'), asyncHandler(adminController.verifyEmployer.bind(adminController)));
adminRouter.patch('/jobs/:id/feature', authenticate, authorize('admin'), asyncHandler(adminController.featureJob.bind(adminController)));
adminRouter.delete('/jobs/:id', authenticate, authorize('admin'), asyncHandler(adminController.deleteJob.bind(adminController)));
adminRouter.get('/analytics', authenticate, authorize('admin'), asyncHandler(adminController.getPlatformAnalytics.bind(adminController)));
