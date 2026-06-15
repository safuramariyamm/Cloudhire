import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { sendResponse } from '../utils/apiResponse';
import { config } from '../config';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: 'strict' as const,
  maxAge: config.jwt.cookieExpire * 24 * 60 * 60 * 1000,
};

export class AuthController {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body);
    res.cookie('refreshToken', result.tokens.refreshToken, COOKIE_OPTIONS);
    return sendResponse(res, 201, 'Registration successful. Please verify your email.', {
      user: result.user,
      accessToken: result.tokens.accessToken,
    });
  }

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body);
    res.cookie('refreshToken', result.tokens.refreshToken, COOKIE_OPTIONS);
    return sendResponse(res, 200, 'Login successful', {
      user: result.user,
      accessToken: result.tokens.accessToken,
    });
  }

  async logout(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    if (req.user && refreshToken) {
      await authService.logout(req.user.userId, refreshToken);
    }
    res.clearCookie('refreshToken');
    return sendResponse(res, 200, 'Logged out successfully');
  }

  async refreshToken(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'Refresh token required' });
    }
    const tokens = await authService.refreshTokens(refreshToken);
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);
    return sendResponse(res, 200, 'Token refreshed', { accessToken: tokens.accessToken });
  }

  async forgotPassword(req: Request, res: Response) {
    await authService.forgotPassword(req.body.email);
    return sendResponse(res, 200, 'If that email exists, a reset link has been sent.');
  }

  async resetPassword(req: Request, res: Response) {
    await authService.resetPassword(req.body.token, req.body.password);
    return sendResponse(res, 200, 'Password reset successful');
  }

  async verifyEmail(req: Request, res: Response) {
    await authService.verifyEmail(req.params.token);
    return sendResponse(res, 200, 'Email verified successfully');
  }

  async getMe(req: Request, res: Response) {
    const { User } = await import('../models/User');
    const user = await User.findById(req.user!.userId);
    return sendResponse(res, 200, 'User profile retrieved', user);
  }
}

export const authController = new AuthController();
