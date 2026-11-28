import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { validateEnv, isProduction } from './config/env.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import timezoneRoutes from './routes/timezone.js';
import settingsRoutes from './routes/settings.js';
import dashboardRoutes from './routes/dashboard.js';
import meetingRoutes from './routes/meetings.js';
import newsletterRoutes from './routes/newsletter.js';
import { verifyToken } from './middleware/auth.js';
import {
  corsOptions,
  securityHeaders,
  rejectOperatorKeys,
  limiters,
  writeLimiter
} from './middleware/security.js';

// Load environment variables - make sure this runs first
dotenv.config();

// Verify required configuration (JWT secret, database URI). In production this also
// rejects missing, placeholder or weak JWT secrets and the server exits.
try {
  validateEnv();
} catch (error) {
  console.error(`ERROR: ${error.message}`);
  process.exit(1);
}

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');

// Only trust proxy headers when explicitly configured (see TRUST_PROXY in .env.example)
if (process.env.TRUST_PROXY) {
  const value = process.env.TRUST_PROXY;
  app.set('trust proxy', /^\d+$/.test(value) ? Number(value) : value === 'true' ? true : value);
}

// Middleware
app.use(securityHeaders);
app.use(cors(corsOptions()));
app.use(express.json({ limit: '100kb' }));
app.use(rejectOperatorKeys);
app.use('/api', limiters.api);
app.use('/api', writeLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', verifyToken, userRoutes);
app.use('/api/timezone', verifyToken, timezoneRoutes);
app.use('/api/user/settings', verifyToken, settingsRoutes);
app.use('/api/dashboard', verifyToken, dashboardRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/newsletter', newsletterRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Meeting Timezone Visualizer API' });
});

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// Global error handler: never expose internal error details to clients
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Malformed JSON / oversized bodies are client errors
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body too large' });
  }

  console.error(err.stack);
  res.status(500).json({ message: 'Server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  if (isProduction()) console.log('Production mode: strict JWT secret and CORS checks are active');
});
