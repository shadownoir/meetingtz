import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import UserActivity from '../models/UserActivity.js';

// Load environment variables
dotenv.config();

// Function to seed dashboard data for testing purposes
const seedDashboardData = async () => {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all users
    const users = await User.find({});
    
    if (users.length === 0) {
      console.log('No users found. Please register at least one user before running this script.');
      process.exit(1);
    }

    console.log(`Found ${users.length} users. Seeding activity data...`);

    // Activity types to seed
    const activityTypes = [
      'login',
      'timezone_view',
      'timezone_create',
      'timezone_update'
    ];

    // Generate random activity dates (last 30 days)
    const generateRandomDate = () => {
      const daysAgo = Math.floor(Math.random() * 30);
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      return date;
    };

    // Delete existing activities for clean seeding
    await UserActivity.deleteMany({});
    console.log('Cleared existing activity data');

    // Generate activities for each user
    const activitiesToInsert = [];

    for (const user of users) {
      // Generate 5-20 random activities per user
      const activityCount = 5 + Math.floor(Math.random() * 15);
      
      for (let i = 0; i < activityCount; i++) {
        const activityType = activityTypes[Math.floor(Math.random() * activityTypes.length)];
        
        activitiesToInsert.push({
          user: user._id,
          activityType,
          details: { 
            seed: true, 
            ...(activityType.includes('timezone') ? { name: `Timezone Config ${i}` } : {}) 
          },
          createdAt: generateRandomDate()
        });
      }
      
      // Always add a recent login
      activitiesToInsert.push({
        user: user._id,
        activityType: 'login',
        details: { seed: true },
        createdAt: new Date()
      });
    }

    // Insert all activities at once
    if (activitiesToInsert.length > 0) {
      await UserActivity.insertMany(activitiesToInsert);
      console.log(`Successfully seeded ${activitiesToInsert.length} activities`);
    }

    console.log('Seed completed successfully');
  } catch (error) {
    console.error('Error seeding dashboard data:', error);
  } finally {
    // Close the database connection
    mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the seeding function
seedDashboardData();
