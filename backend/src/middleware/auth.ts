import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';
import { User } from '../models/User';
import { AuthenticationError, AuthorizationError } from '../utils/AppError';
import { UserRole } from '../models/User';

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: UserRole;
        email: string;
      };
    }
  }
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    // Check Authorization header
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Check cookie
    else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      throw new AuthenticationError('Access token required');
    }

    const payload: JwtPayload = verifyAccessToken(token);

    // Verify user still exists and is active
    const user = await User.findById(payload.userId).select('isActive isSuspended role email');
    if (!user) {
      throw new AuthenticationError('User no longer exists');
    }
    if (!user.isActive || user.isSuspended) {
      throw new AuthenticationError('Account is suspended or inactive');
    }

    req.user = {
      userId: payload.userId,
      role: user.role,
      email: user.email,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AuthenticationError());
    }
    if (!roles.includes(req.user.role as UserRole)) {
      return next(new AuthorizationError(`Role '${req.user.role}' is not authorized for this resource`));
    }
    next();
  };
};

// Optional auth - attaches user if token present but doesn't fail
export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.userId).select('isActive isSuspended role email');
      if (user && user.isActive && !user.isSuspended) {
        req.user = { userId: payload.userId, role: user.role, email: user.email };
      }
    }
  } catch {
    // Ignore auth errors for optional auth
  }
  next();
};
