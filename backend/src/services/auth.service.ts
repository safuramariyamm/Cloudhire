import crypto from 'crypto';
import { User, IUser } from '../models/User';
import { Candidate } from '../models/Candidate';
import { Employer } from '../models/Employer';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt';
import { sendEmail, emailTemplates } from '../utils/email';
import { AppError, ConflictError, AuthenticationError, NotFoundError } from '../utils/AppError';
import { config } from '../config';
import { logger } from '../utils/logger';

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'candidate' | 'employer';
  companyName?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export class AuthService {
  async register(input: RegisterInput) {
    const { email, password, firstName, lastName, role, companyName } = input;

    // Check duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Create user
    const user = await User.create({ email, password, firstName, lastName, role });

    // Create role-specific profile
    if (role === 'candidate') {
      await Candidate.create({ userId: user._id });
    } else if (role === 'employer') {
      if (!companyName) throw new AppError('Company name required for employer registration', 400);
      await Employer.create({
        userId: user._id,
        companyName,
        industry: 'Technology', // Default, to be updated later
        companySize: '1-10',
      });
    }

    // Send verification email
    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ validateBeforeSave: false });

    await sendEmail({
      to: user.email,
      ...emailTemplates.verification(user.firstName, verificationToken, config.client.url),
    });

    logger.info(`New user registered: ${user.email} (${role})`);

    const tokens = generateTokenPair({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    // Store refresh token
    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: tokens.refreshToken },
      lastLogin: new Date(),
    });

    return { user, tokens };
  }

  async login(input: LoginInput) {
    const { email, password } = input;

    const user = await User.findOne({ email })
      .select('+password +refreshTokens')
      .lean<IUser & { password: string; refreshTokens: string[] }>();

    if (!user) throw new AuthenticationError('Invalid email or password');
    if (!await (User.prototype.comparePassword.call(user as unknown as IUser, password))) {
      throw new AuthenticationError('Invalid email or password');
    }
    if (!user.isActive || user.isSuspended) {
      throw new AuthenticationError('Account suspended or inactive. Contact support.');
    }

    const tokens = generateTokenPair({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: tokens.refreshToken },
      lastLogin: new Date(),
    });

    logger.info(`User logged in: ${email}`);
    return { user, tokens };
  }

  async refreshTokens(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);

    const user = await User.findById(payload.userId).select('+refreshTokens');
    if (!user) throw new AuthenticationError('User not found');
    if (!user.refreshTokens.includes(refreshToken)) {
      throw new AuthenticationError('Invalid refresh token');
    }

    // Rotate refresh token
    const tokens = generateTokenPair({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    // Remove old, add new
    user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
    user.refreshTokens.push(tokens.refreshToken);
    await user.save({ validateBeforeSave: false });

    return tokens;
  }

  async logout(userId: string, refreshToken: string) {
    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: refreshToken },
    });
    logger.info(`User logged out: ${userId}`);
  }

  async forgotPassword(email: string) {
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal user existence
      return;
    }

    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    await sendEmail({
      to: user.email,
      ...emailTemplates.passwordReset(user.firstName, resetToken, config.client.url),
    });

    logger.info(`Password reset email sent: ${email}`);
  }

  async resetPassword(token: string, newPassword: string) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpire: { $gt: Date.now() },
    }).select('+passwordResetToken +passwordResetExpire');

    if (!user) throw new AppError('Invalid or expired reset token', 400, 'INVALID_RESET_TOKEN');

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpire = undefined;
    user.refreshTokens = []; // Invalidate all sessions
    await user.save();

    logger.info(`Password reset successful: ${user.email}`);
  }

  async verifyEmail(token: string) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpire: { $gt: Date.now() },
    }).select('+emailVerificationToken +emailVerificationExpire');

    if (!user) throw new AppError('Invalid or expired verification token', 400);

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save({ validateBeforeSave: false });

    logger.info(`Email verified: ${user.email}`);
    return user;
  }
}

export const authService = new AuthService();
