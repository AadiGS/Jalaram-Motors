# Rate Limiting Configuration

## Overview

Comprehensive rate limiting has been implemented to protect the API from DDoS attacks, brute force attempts, and abuse.

## Implementation Files

- **Configuration:** `backend/src/common/middleware/rate-limit.ts`
- **Main App:** `backend/src/main.ts` (applies `apiLimiter` to all `/api` routes)
- **Route Specific:** `backend/src/routes/index.ts` (applies specific limiters per route)

## Rate Limiters

### 1. General API Limiter (`apiLimiter`)
Applied to all `/api` routes as a baseline protection.

**Limits:**
- Production: 100 requests per 15 minutes per IP
- Development: 1000 requests per 15 minutes
- Skips localhost in development

**Use Case:** Prevents general API abuse

### 2. Authentication Limiter (`authLimiter`)
Applied to `/api/auth` routes (login, refresh token, etc.)

**Limits:**
- Production: 5 requests per 15 minutes per IP
- Development: 100 requests per 15 minutes
- Skips successful requests (doesn't count successful logins)

**Use Case:** Prevents brute force password attacks

**Routes Protected:**
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/change-password`

### 3. Form Submission Limiter (`formLimiter`)
Applied to form endpoints that send emails or create records.

**Limits:**
- Production: 10 requests per hour per IP
- Development: 100 requests per hour

**Use Case:** Prevents spam submissions

**Routes Protected:**
- `/api/enquiries/*` - Product enquiry forms
- `/api/testimonials/*` - Testimonial submissions

### 4. Public Read Limiter (`publicLimiter`)
Applied to public browsing endpoints with lenient limits.

**Limits:**
- Production: 200 requests per 5 minutes per IP
- Development: 2000 requests per 5 minutes (effectively disabled)

**Use Case:** Allows normal browsing while preventing scraping

**Routes Protected:**
- `/api/categories/*` - Category listings
- `/api/products/*` - Product listings and details
- `/api/emi/*` - EMI calculations
- `/api/dealers/*` - Dealer/showroom information
- `/api/showrooms/*` - Showroom listings

### 5. OTP Limiter (`otpLimiter`)
**Not currently in use** but available for SMS/email verification endpoints.

**Limits:**
- Production: 3 requests per hour per IP
- Development: 50 requests per hour

**Use Case:** Prevents SMS/email bombing attacks

**Usage Example:**
```typescript
router.post('/send-otp', otpLimiter, sendOTPHandler);
router.post('/verify-otp', otpLimiter, verifyOTPHandler);
```

## Rate Limit Response

When rate limit is exceeded, the API returns:

**Status Code:** `429 Too Many Requests`

**Response Body:**
```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later."
}
```

**Headers:**
- `RateLimit-Limit`: Maximum number of requests allowed
- `RateLimit-Remaining`: Number of requests remaining
- `RateLimit-Reset`: Timestamp when the limit resets

## Configuration

### Environment-Based Behavior

**Production (`NODE_ENV=production`):**
- Strict limits enforced
- All IPs are rate limited

**Development (`NODE_ENV=development`):**
- Lenient limits (10x higher)
- Localhost IPs (127.0.0.1, ::1) are skipped for general API limiter
- Useful for testing without hitting limits

### Customizing Limits

Edit `backend/src/common/middleware/rate-limit.ts`:

```typescript
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Time window
  max: appConfig.nodeEnv === 'production' ? 100 : 1000, // Max requests
  // ... other options
});
```

## Testing Rate Limits

### Check Rate Limit Headers
```bash
# Make a request and check headers
curl -I https://api.yourdomain.com/api/products

# Response includes:
# RateLimit-Limit: 200
# RateLimit-Remaining: 199
# RateLimit-Reset: 1640000000
```

### Test Rate Limit Exceeded
```bash
# Repeatedly call auth endpoint to hit limit
for i in {1..10}; do
  curl -X POST https://api.yourdomain.com/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}'
done

# After 5 attempts in production, you'll get:
# HTTP 429 Too Many Requests
# {"success":false,"error":"Too many authentication attempts, please try again after 15 minutes."}
```

### Bypass for Load Testing
If you need to bypass rate limits for load testing:

1. **Option 1:** Set `NODE_ENV=development` temporarily
2. **Option 2:** Add your load testing IP to skip list:
   ```typescript
   skip: (req) => {
     const ip = req.ip || req.socket.remoteAddress || '';
     return ip === 'YOUR_LOAD_TESTING_IP';
   }
   ```

## Security Benefits

### 1. DDoS Protection
- Prevents attackers from overwhelming the API
- General limiter stops bulk request floods
- Per-route limiters protect specific endpoints

### 2. Brute Force Prevention
- Auth limiter stops password guessing attacks
- Only 5 login attempts per 15 minutes in production
- Successful logins don't count against limit

### 3. Spam Prevention
- Form limiter stops automated form submissions
- Prevents email/SMS bombing via enquiry forms
- Limits testimonial spam

### 4. Resource Conservation
- Prevents excessive database queries
- Reduces server load
- Protects against scrapers

## Monitoring

### Logs
Rate limit events are not logged by default to avoid log spam. To enable logging:

```typescript
export const apiLimiter = rateLimit({
  // ... existing config
  handler: (req, res) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method
    });
    res.status(429).json({
      success: false,
      error: 'Too many requests from this IP, please try again later.'
    });
  },
});
```

### Metrics
Consider integrating with monitoring tools:
- Track 429 responses in application monitoring
- Alert on unusual rate limit patterns
- Monitor if legitimate users are hitting limits

## Production Checklist

- [x] Rate limiting middleware created
- [x] General API limiter applied to `/api`
- [x] Auth limiter applied to `/api/auth`
- [x] Form limiter applied to submissions
- [x] Public limiter applied to read endpoints
- [x] Environment-based limits configured
- [x] Proper error messages configured
- [x] Standard headers enabled
- [ ] Monitor 429 responses in production
- [ ] Adjust limits based on real traffic patterns

## Future Enhancements

### 1. Redis Store
For distributed rate limiting across multiple servers:

```typescript
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '../redis';

export const apiLimiter = rateLimit({
  store: new RedisStore({
    client: getRedisClient(),
    prefix: 'rl:',
  }),
  // ... other config
});
```

### 2. IP Whitelist
For trusted IPs (monitoring tools, internal services):

```typescript
const WHITELISTED_IPS = ['1.2.3.4', '5.6.7.8'];

skip: (req) => {
  const ip = req.ip || req.socket.remoteAddress || '';
  return WHITELISTED_IPS.includes(ip);
}
```

### 3. User-Based Limiting
For authenticated users, limit by user ID instead of IP:

```typescript
keyGenerator: (req: AuthRequest) => {
  return req.user?.userId || req.ip || 'unknown';
}
```

### 4. Dynamic Limits
Adjust limits based on user tier (premium users get higher limits):

```typescript
max: (req: AuthRequest) => {
  if (req.user?.role === 'PREMIUM') return 500;
  if (req.user?.role === 'ADMIN') return 1000;
  return 100;
}
```

## Summary

✅ **Comprehensive protection** against DDoS, brute force, and spam  
✅ **Production-ready** with strict limits  
✅ **Development-friendly** with lenient limits  
✅ **Scalable** with Redis support ready  
✅ **Customizable** per route and environment  

The rate limiting implementation provides robust protection while maintaining a good user experience for legitimate users.
