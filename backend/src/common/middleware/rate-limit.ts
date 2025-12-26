import rateLimit from 'express-rate-limit';
import { appConfig } from '../../config/app.config';

/**
 * General API rate limiter
 * Limits all API requests to prevent abuse
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: appConfig.nodeEnv === 'production' ? 100 : 1000, // Limit each IP to 100 requests per windowMs in production
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Skip rate limiting in development for localhost
  skip: (req) => {
    if (appConfig.nodeEnv === 'development') {
      const ip = req.ip || req.socket.remoteAddress || '';
      return ip.includes('127.0.0.1') || ip.includes('::1') || ip.includes('localhost');
    }
    return false;
  },
});

/**
 * Strict rate limiter for authentication endpoints
 * Prevents brute force attacks on login/register
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: appConfig.nodeEnv === 'production' ? 5 : 100, // Limit each IP to 5 login attempts per 15 minutes in production
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

/**
 * Moderate rate limiter for form submissions
 * Prevents spam on contact forms, enquiries, etc.
 */
export const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: appConfig.nodeEnv === 'production' ? 10 : 100, // Limit each IP to 10 form submissions per hour in production
  message: {
    success: false,
    error: 'Too many form submissions, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Very strict rate limiter for OTP/verification endpoints
 * Prevents SMS/email bombing
 */
export const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: appConfig.nodeEnv === 'production' ? 3 : 50, // Limit each IP to 3 OTP requests per hour in production
  message: {
    success: false,
    error: 'Too many OTP requests, please try again after an hour.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Lenient rate limiter for public read-only endpoints
 * Allows higher traffic for product listings, search, etc.
 */
export const publicLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: appConfig.nodeEnv === 'production' ? 200 : 2000, // Limit each IP to 200 requests per 5 minutes in production
  message: {
    success: false,
    error: 'Too many requests, please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    if (appConfig.nodeEnv === 'development') {
      return true; // Skip in development
    }
    return false;
  },
});
