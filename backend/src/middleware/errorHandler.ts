import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import { config } from '../config';

interface ErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: unknown;
  stack?: string;
}

const handleCastError = (err: mongoose.Error.CastError): AppError => {
  return new AppError(`Invalid ${err.path}: ${err.value}`, 400, 'CAST_ERROR');
};

const handleDuplicateKeyError = (err: { keyValue: Record<string, unknown> }): AppError => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  return new AppError(`Duplicate value for field '${field}': '${value}'`, 409, 'DUPLICATE_KEY');
};

const handleValidationError = (err: mongoose.Error.ValidationError): AppError => {
  const errors = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation failed: ${errors.join(', ')}`, 400, 'VALIDATION_ERROR');
};

const handleJwtError = (): AppError => {
  return new AppError('Invalid token. Please log in again', 401, 'INVALID_TOKEN');
};

const handleJwtExpiredError = (): AppError => {
  return new AppError('Your token has expired. Please log in again', 401, 'TOKEN_EXPIRED');
};

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = { ...err } as AppError;
  error.message = err.message;

  // Log the error
  if ((err as AppError).isOperational) {
    logger.warn(`Operational error: ${err.message}`, { url: req.url, method: req.method });
  } else {
    logger.error(`Unexpected error: ${err.message}`, {
      stack: err.stack,
      url: req.url,
      method: req.method,
    });
  }

  // Mongoose CastError
  if (err instanceof mongoose.Error.CastError) {
    error = handleCastError(err);
  }

  // MongoDB Duplicate Key
  if ((err as NodeJS.ErrnoException).code === '11000') {
    error = handleDuplicateKeyError(err as unknown as { keyValue: Record<string, unknown> });
  }

  // Mongoose Validation Error
  if (err instanceof mongoose.Error.ValidationError) {
    error = handleValidationError(err);
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    error = handleJwtError();
  }
  if (err.name === 'TokenExpiredError') {
    error = handleJwtExpiredError();
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  const response: ErrorResponse = {
    success: false,
    message,
    code: error.code,
  };

  if (config.env === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

// 404 handler
export const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404, 'NOT_FOUND'));
};
