/**
 * Database migration for user settings
 * 
 * This script creates default settings for all existing users
 * Run with: node settings-migrate.cjs
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/timezone-visualizer';

// Define schemas
const userSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  password: String,
  membershipPlan: String
});

const userSettingsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  theme: {
    type: String,
    enum: ['light', 'dark', 'system'],
    default: 'light'
  },
  defaultWorkingHoursStart: {
    type: String,
    default: '09:00'
  },
  defaultWorkingHoursEnd: {
    type: String,
    default: '17:00'
  },
  showWeekends: {
    type: Boolean,
    default: true
  },
  timeFormat: {
    type: String,
    enum: ['12h', '24h'],
    default: '24h'
  },
  notifications: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Define models
const User = mongoose.model('User', userSchema);
const UserSettings = mongoose.model('UserSettings', userSettingsSchema);

async function runMigration() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    console.log('Fetching all users...');
    const users = await User.find({});
    console.log(`Found ${users.length} users`);

    // Create default settings for users who don't have settings
    for (const user of users) {
      const existingSettings = await UserSettings.findOne({ user: user._id });
      
      if (!existingSettings) {
        console.log(`Creating default settings for user: ${user.email}`);
        
        const newSettings = new UserSettings({
          user: user._id,
          theme: 'light',
          defaultWorkingHoursStart: '09:00',
          defaultWorkingHoursEnd: '17:00',
          showWeekends: true,
          timeFormat: '24h',
          notifications: true
        });
        
        await newSettings.save();
        console.log(`Created settings for ${user.email}`);
      } else {
        console.log(`Settings already exist for user: ${user.email}`);
      }
    }

    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the migration
runMigration();
