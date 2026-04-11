import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import { env } from '../config/env';
import Log from '../models/Log.model';

/**
 * Global error handling middleware.
 * Formats errors consistently and prevents leak of sensitive info in production.
 */
export const errorHandler = async (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Log to console (Pino)
  logger.error({
    message: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    url: _req.originalUrl,
    method: _req.method,
  });

  // Store log in Database (Step 16)
  try {
    await Log.create({
      level: 'error',
      message: err.message,
      meta: {
        stack: err.stack,
        url: _req.originalUrl,
        method: _req.method,
        ip: _req.ip,
      },
    });
  } catch (dbLogErr) {
    logger.error('Failed to store log in DB:', dbLogErr);
  }

  res.status(statusCode).json({
    success: false,
    message: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

/**
 * Middleware for handling 404 (Not Found) routes.
 */
export const notFound = (req: Request, res: Response, _next: NextFunction) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: error.message,
    stack: env.NODE_ENV === 'development' ? error.stack : undefined,
  });
};
