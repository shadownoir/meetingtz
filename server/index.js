import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import timezoneRoutes from './routes/timezone.js';
import settingsRoutes from './routes/settings.js';
import dashboardRoutes from './routes/dashboard.js';
import meetingRoutes from './routes/meetings.js';
import newsletterRoutes from './routes/newsletter.js';
import { verifyToken } from './middleware/auth.js';

// Load environment variables - make sure this runs first
dotenv.config();

// Verify that required environment variables are present
if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET environment variable is not set');
  process.exit(1);
}

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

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

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
