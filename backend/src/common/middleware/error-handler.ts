import { Request, Response, NextFunction } from 'express';
import { logger } from '../logger';
import { errorResponse } from '../utils';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true,
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof AppError) {
    logger.warn(`AppError: ${err.message}`, {
      statusCode: err.statusCode,
      path: req.path,
      method: req.method,
    });

    return res.status(err.statusCode).json(
      errorResponse(err.message, 'Request failed'),
    );
  }

  // Unexpected errors
  logger.error('Unexpected error:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  return res.status(500).json(
    errorResponse('Internal server error', 'An unexpected error occurred'),
  );
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json(
    errorResponse('Not Found', `Route ${req.method} ${req.path} not found`),
  );
}

