import { body, query, param } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ValidationError } from '../utils/AppError';

export const validate = (req: Request, _res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg).join(', ');
    throw new ValidationError(messages);
  }
  next();
};

// ─── Auth Validators ──────────────────────────────────────────────────────────

export const registerValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }),
  body('lastName').trim().notEmpty().withMessage('Last name is required').isLength({ max: 50 }),
  body('role').isIn(['candidate', 'employer']).withMessage('Role must be candidate or employer'),
];

export const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
];

export const resetPasswordValidator = [
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('token').notEmpty().withMessage('Reset token is required'),
];

// ─── Job Validators ───────────────────────────────────────────────────────────

export const createJobValidator = [
  body('title').trim().notEmpty().withMessage('Job title is required').isLength({ max: 200 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('jobType')
    .isIn(['full-time', 'part-time', 'contract', 'freelance', 'internship'])
    .withMessage('Invalid job type'),
  body('workMode').isIn(['remote', 'onsite', 'hybrid']).withMessage('Invalid work mode'),
  body('experienceLevel')
    .isIn(['fresher', 'junior', 'mid', 'senior', 'lead', 'manager', 'executive'])
    .withMessage('Invalid experience level'),
  body('skills').isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('industry').notEmpty().withMessage('Industry is required'),
  body('category').notEmpty().withMessage('Category is required'),
];

// ─── Application Validators ───────────────────────────────────────────────────

export const applyJobValidator = [
  body('coverLetter').optional().isLength({ max: 5000 }),
];

// ─── Pagination Query Validators ──────────────────────────────────────────────

export const paginationValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const idParamValidator = [
  param('id').isMongoId().withMessage('Invalid ID format'),
];
