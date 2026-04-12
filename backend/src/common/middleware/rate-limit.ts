import rateLimit from 'express-rate-limit';
import { Request } from 'express';
import { appConfig } from '../../config/app.config';

/**
 * Extracts the real client IP, preferring Cloudflare's CF-Connecting-IP header.
 * Falls back to X-Forwarded-For then req.ip so the limiter always tracks real
 * users rather than Cloudflare's or Nginx's proxy IPs.
 */
function getRealIp(req: Request): string {
  const cfIp = req.headers['cf-connecting-ip'];
  if (cfIp) return Array.isArray(cfIp) ? cfIp[0] : cfIp;

  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const first = Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0];
    return first.trim();
  }

  return req.ip || req.socket.remoteAddress || '0.0.0.0';
}

/**
 * General API rate limiter — 1000 req / 15 min per real IP.
 * Applied to all /api routes in main.ts as a baseline catch-all.
 * Public routes get their own, even more lenient publicLimiter below.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: appConfig.nodeEnv === 'production' ? 1000 : 10000,
  keyGenerator: getRealIp,
  message: {
    success: false,
    error: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    if (appConfig.nodeEnv === 'development') {
      const ip = req.ip || req.socket.remoteAddress || '';
      return ip.includes('127.0.0.1') || ip.includes('::1');
    }
    return false;
  },
});

/**
 * Auth endpoints — 20 attempts / 15 min per real IP.
 * Prevents brute-force login attacks; successful requests don't count.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: appConfig.nodeEnv === 'production' ? 20 : 200,
  keyGenerator: getRealIp,
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

/**
 * Public read-only endpoints — 2000 req / 5 min per real IP.
 * Products, categories, settings, EMI — can be hit many times per page load.
 * With in-memory caching most hits never reach the DB anyway.
 */
export const publicLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: appConfig.nodeEnv === 'production' ? 2000 : 20000,
  keyGenerator: getRealIp,
  message: {
    success: false,
    error: 'Too many requests, please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => appConfig.nodeEnv === 'development',
});

/**
 * Form submission endpoints — 30 submissions / hour per real IP.
 * Prevents spam on enquiry / contact forms.
 */
export const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: appConfig.nodeEnv === 'production' ? 30 : 300,
  keyGenerator: getRealIp,
  message: {
    success: false,
    error: 'Too many form submissions, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * OTP / verification endpoints — 5 requests / hour per real IP.
 * Prevents SMS/email bombing.
 */
export const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: appConfig.nodeEnv === 'production' ? 5 : 50,
  keyGenerator: getRealIp,
  message: {
    success: false,
    error: 'Too many OTP requests, please try again after an hour.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
