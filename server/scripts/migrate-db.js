import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import TimezoneConfig from '../models/TimezoneConfig.js';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from parent directory's .env file
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not defined in the .env file');
  process.exit(1);
}

// Demo user data
const demoUsers = [
  {
    fullName: 'Demo User',
    email: 'demo@example.com',
    password: 'password123', // Will be hashed before saving
    membershipPlan: 'basic',
    membershipStartDate: new Date(),
    membershipExpiryDate: null
  },
  {
    fullName: 'Pro User',
    email: 'pro@example.com',
    password: 'password123', // Will be hashed before saving
    membershipPlan: 'pro',
    membershipStartDate: new Date(),
    membershipExpiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  }
];

// Demo timezone configurations
const demoTimezoneConfigs = [
  {
    name: 'Global Team',
    timezones: [
      {
        name: 'Pacific Time',
        city: 'San Francisco',
        country: 'USA',
        offset: 'UTC-8/UTC-7',
        identifier: 'America/Los_Angeles',
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00'
      },
      {
        name: 'Eastern Time',
        city: 'New York',
        country: 'USA',
        offset: 'UTC-5/UTC-4',
        identifier: 'America/New_York',
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00'
      },
      {
        name: 'Central European Time',
        city: 'Berlin',
        country: 'Germany',
        offset: 'UTC+1/UTC+2',
        identifier: 'Europe/Berlin',
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00'
      }
    ],
    isDefault: true
  },
  {
    name: 'APAC Team',
    timezones: [
      {
        name: 'Japan Standard Time',
        city: 'Tokyo',
        country: 'Japan',
        offset: 'UTC+9',
        identifier: 'Asia/Tokyo',
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00'
      },
      {
        name: 'Australian Eastern Time',
        city: 'Sydney',
        country: 'Australia',
        offset: 'UTC+10/UTC+11',
        identifier: 'Australia/Sydney',
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00'
      },
      {
        name: 'Singapore Time',
        city: 'Singapore',
        country: 'Singapore',
        offset: 'UTC+8',
        identifier: 'Asia/Singapore',
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00'
      }
    ],
    isDefault: false
  }
];

async function runMigrations() {
  try {
    console.log('Starting database migrations...');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    
    // Check if migrations need to be run (only if collections are empty)
    const userCount = await User.countDocuments();
    
    if (userCount === 0) {
      console.log('No users found. Creating demo users...');
      
      // Create demo users
      for (const userData of demoUsers) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(userData.password, salt);
        
        const user = new User({
          ...userData,
          password: hashedPassword
        });
        
        const savedUser = await user.save();
        console.log(`Created user: ${savedUser.email} (${savedUser._id})`);
        
        // Create demo timezone configurations for this user
        if (userData.email === 'demo@example.com') {
          for (const configData of demoTimezoneConfigs) {
            const timezoneConfig = new TimezoneConfig({
              ...configData,
              user: savedUser._id
            });
            
            const savedConfig = await timezoneConfig.save();
            console.log(`Created timezone config: ${savedConfig.name} for user ${savedUser.email}`);
          }
        }
      }
      
      console.log('Demo data migration completed successfully.');
    } else {
      console.log(`Found ${userCount} existing users. Skipping demo user creation.`);
      
      // Check for any existing users without the membership fields
      const usersToUpdate = await User.find({
        $or: [
          { membershipPlan: { $exists: false } },
          { membershipStartDate: { $exists: false } }
        ]
      });
      
      if (usersToUpdate.length > 0) {
        console.log(`Found ${usersToUpdate.length} users without membership information. Updating...`);
        
        for (const user of usersToUpdate) {
          user.membershipPlan = 'basic';
          user.membershipStartDate = new Date();
          user.membershipExpiryDate = null;
          
          await user.save();
          console.log(`Updated user: ${user.email} with basic membership plan`);
        }
      }
    }
    
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    console.log('Migration completed');
    
  } catch (error) {
    console.error('Migration Error:', error);
    process.exit(1);
  }
}

runMigrations();
