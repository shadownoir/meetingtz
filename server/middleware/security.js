import mongoose from 'mongoose';
import { getAllowedOrigins, isProduction } from '../config/env.js';

// ---------------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------------
// Requests without an Origin header (same-origin, curl, server-to-server) are not
// subject to CORS. Browser requests from other origins only receive CORS headers
// when the origin is on the allow-list (see CORS_ORIGINS in server/.env.example).
export const corsOptions = () => {
  const allowed = getAllowedOrigins();
  return {
    origin(origin, callback) {
      if (!origin || allowed.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600
  };
};

// ---------------------------------------------------------------------------
// Basic security headers (API responses only)
// ---------------------------------------------------------------------------
export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  res.setHeader('Cache-Control', 'no-store');
  next();
};

// ---------------------------------------------------------------------------
// NoSQL injection guard
// ---------------------------------------------------------------------------
// Rejects request bodies / query strings containing MongoDB operator keys ("$ne",
// "$gt", ...) or dotted keys, e.g. {"email": {"$ne": ""}} in a login request.
const hasOperatorKeys = (value, depth = 0) => {
  if (depth > 10) return true; // absurdly deep nesting
  if (Array.isArray(value)) return value.some((v) => hasOperatorKeys(v, depth + 1));
  if (value && typeof value === 'object') {
    return Object.keys(value).some(
      (key) => key.startsWith('$') || key.includes('.') || hasOperatorKeys(value[key], depth + 1)
    );
  }
  return false;
};

export const rejectOperatorKeys = (req, res, next) => {
  if (hasOperatorKeys(req.body) || hasOperatorKeys(req.query)) {
    return res.status(400).json({ message: 'Invalid request' });
  }
  next();
};

// ---------------------------------------------------------------------------
// Route parameter validation (prevents CastErrors / malformed ids)
// ---------------------------------------------------------------------------
export const validateObjectIdParam = (req, res, next, value) => {
  if (!mongoose.Types.ObjectId.isValid(value) || String(value).length !== 24) {
    return res.status(400).json({ message: 'Invalid id' });
  }
  next();
};

// ---------------------------------------------------------------------------
// In-memory rate limiting
// ---------------------------------------------------------------------------
// Simple fixed-window limiter keyed by client IP. State lives in this process only, so
// it resets on restart and is not shared between instances. Put a real limiter in front
// of the app (reverse proxy / CDN) for anything beyond a demo deployment.
// Set TRUST_PROXY (see README) if the app runs behind a reverse proxy, otherwise all
// clients share the proxy's IP.
export const createRateLimiter = ({ name, windowMs, max, skipSuccessful = false, message }) => {
  const hits = new Map();

  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, Math.min(windowMs, 60_000));
  timer.unref();

  return (req, res, next) => {
    // Test hook: never available in production.
    if (!isProduction() && process.env.RATE_LIMIT_DISABLED === 'true') return next();

    const now = Date.now();
    const key = `${name}:${req.ip}`;
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, max - entry.count)));

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        message: message || 'Too many requests. Please try again later.'
      });
    }

    if (skipSuccessful) {
      res.on('finish', () => {
        if (res.statusCode < 400 && entry.count > 0) entry.count -= 1;
      });
    }
    next();
  };
};

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

export const limiters = {
  // Whole API: generous, protects against floods
  api: createRateLimiter({ name: 'api', windowMs: 15 * MINUTE, max: 1000 }),
  // Failed logins only (successful logins do not count)
  login: createRateLimiter({
    name: 'login',
    windowMs: 15 * MINUTE,
    max: 10,
    skipSuccessful: true,
    message: 'Too many failed login attempts. Please try again later.'
  }),
  register: createRateLimiter({
    name: 'register',
    windowMs: HOUR,
    max: 10,
    message: 'Too many registration attempts. Please try again later.'
  }),
  newsletter: createRateLimiter({
    name: 'newsletter',
    windowMs: HOUR,
    max: 10,
    message: 'Too many newsletter requests. Please try again later.'
  }),
  upgrade: createRateLimiter({ name: 'upgrade', windowMs: HOUR, max: 20 }),
  // Authenticated writes (configs, meetings, settings, profile)
  write: createRateLimiter({ name: 'write', windowMs: 15 * MINUTE, max: 300 })
};

export const writeLimiter = (req, res, next) =>
  req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS'
    ? next()
    : limiters.write(req, res, next);
