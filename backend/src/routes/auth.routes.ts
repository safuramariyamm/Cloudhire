import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  validate,
} from '../middleware/validate';

const router = Router();

router.post('/register', registerValidator, validate, asyncHandler(authController.register.bind(authController)));
router.post('/login', loginValidator, validate, asyncHandler(authController.login.bind(authController)));
router.post('/logout', authenticate, asyncHandler(authController.logout.bind(authController)));
router.post('/refresh-token', asyncHandler(authController.refreshToken.bind(authController)));
router.post('/forgot-password', forgotPasswordValidator, validate, asyncHandler(authController.forgotPassword.bind(authController)));
router.post('/reset-password', resetPasswordValidator, validate, asyncHandler(authController.resetPassword.bind(authController)));
router.get('/verify-email/:token', asyncHandler(authController.verifyEmail.bind(authController)));
router.get('/me', authenticate, asyncHandler(authController.getMe.bind(authController)));

export default router;
