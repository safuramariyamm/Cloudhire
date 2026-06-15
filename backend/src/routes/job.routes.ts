import { Router } from 'express';
import { jobController } from '../controllers/job.controller';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import { createJobValidator, validate, paginationValidator, idParamValidator } from '../middleware/validate';

const router = Router();

// Public routes
router.get('/', paginationValidator, validate, asyncHandler(jobController.getJobs.bind(jobController)));
router.get('/featured', asyncHandler(jobController.getFeaturedJobs.bind(jobController)));
router.get('/trending', asyncHandler(jobController.getTrendingJobs.bind(jobController)));
router.get('/:id', optionalAuth, idParamValidator, validate, asyncHandler(jobController.getJobById.bind(jobController)));

// Employer routes
router.post('/', authenticate, authorize('employer'), createJobValidator, validate, asyncHandler(jobController.createJob.bind(jobController)));
router.get('/employer/my-jobs', authenticate, authorize('employer'), asyncHandler(jobController.getMyJobs.bind(jobController)));
router.put('/:id', authenticate, authorize('employer'), idParamValidator, validate, asyncHandler(jobController.updateJob.bind(jobController)));
router.delete('/:id', authenticate, authorize('employer', 'admin'), idParamValidator, validate, asyncHandler(jobController.deleteJob.bind(jobController)));
router.patch('/:id/close', authenticate, authorize('employer'), idParamValidator, validate, asyncHandler(jobController.closeJob.bind(jobController)));

export default router;
