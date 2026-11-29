import type { Request, Response, NextFunction } from 'express';
import type { AuthRequest } from './auth.ts';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}) {
  const buckets = new Map<string, RateLimitBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const authReq = req as AuthRequest;
    const identity = authReq.user?.uid || req.ip || 'anonymous';
    const key = `${options.keyPrefix}:${identity}`;
    const now = Date.now();

    // Opportunistic cleanup of expired buckets to keep memory bounded
    if (buckets.size > 1000) {
      for (const [k, v] of buckets.entries()) {
        if (v.resetAt <= now) {
          buckets.delete(k);
        }
      }
    }

    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (current.count >= options.maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({
        error: `Rate limit exceeded for AI requests. Please wait ${retryAfterSeconds} seconds before retrying.`,
      });
      return;
    }

    current.count += 1;
    next();
  };
}
