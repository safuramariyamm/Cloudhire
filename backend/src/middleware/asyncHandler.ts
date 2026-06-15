import { Request, Response, NextFunction, RequestHandler } from 'express';

// Wraps async route handlers to catch errors and pass to error middleware
export const asyncHandler = (fn: RequestHandler) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
