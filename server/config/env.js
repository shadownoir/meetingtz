// Environment validation. Called once at startup (before the server listens).
//
// - JWT_SECRET is always required.
// - In production (NODE_ENV=production) it must also be long, non-placeholder and
//   not trivially low-entropy. The server refuses to start otherwise.

const MIN_PRODUCTION_SECRET_LENGTH = 32;

// Values/words that indicate an example or default secret rather than a generated one.
const PLACEHOLDER_PATTERN =
  /change[_-]?me|your[_-]|secret[_-]?key|example|placeholder|default|password|meeting_timezone_visualizer|replace[_-]?me|todo/i;

export const isProduction = () => process.env.NODE_ENV === 'production';

export function getJwtSecretProblems(secret) {
  const problems = [];

  if (!secret || !secret.trim()) {
    problems.push('JWT_SECRET is not set');
    return problems;
  }
  if (secret.length < MIN_PRODUCTION_SECRET_LENGTH) {
    problems.push(`JWT_SECRET is shorter than ${MIN_PRODUCTION_SECRET_LENGTH} characters`);
  }
  if (PLACEHOLDER_PATTERN.test(secret)) {
    problems.push('JWT_SECRET looks like a placeholder or example value');
  }
  if (new Set(secret).size < 10) {
    problems.push('JWT_SECRET has too little variety (low entropy)');
  }
  return problems;
}

export function validateEnv() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  const problems = getJwtSecretProblems(process.env.JWT_SECRET);

  if (isProduction()) {
    if (problems.length > 0) {
      throw new Error(
        `Refusing to start in production with an insecure JWT secret: ${problems.join('; ')}. ` +
          "Generate one with: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
      );
    }
    if (!process.env.CORS_ORIGINS) {
      console.warn(
        'WARNING: CORS_ORIGINS is not set. Cross-origin browser requests will be rejected. ' +
          'Set it to a comma-separated list of allowed origins if the frontend is on a different origin.'
      );
    }
    return;
  }

  // Development / test: a secret is mandatory, weak values only produce a warning.
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not set');
  }
  if (problems.length > 0) {
    console.warn(
      `WARNING: weak JWT secret (${problems.join('; ')}). This is accepted outside production only.`
    );
  }
}

const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

// Explicit allow-list of origins for CORS.
// CORS_ORIGINS (comma separated) always wins. Without it, local development origins are
// allowed outside production and nothing cross-origin is allowed in production.
export function getAllowedOrigins() {
  const configured = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
  if (configured.length > 0) return configured;
  return isProduction() ? [] : DEV_ORIGINS;
}
