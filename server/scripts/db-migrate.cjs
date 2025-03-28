const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Read the .env file directly
const envPath = path.resolve(__dirname, '..', '.env');
console.log(`Looking for .env file at: ${envPath}`);

let mongoUri;

if (fs.existsSync(envPath)) {
  console.log('.env file found!');
  
  // Parse the .env file manually to extract MONGODB_URI
  const envContent = fs.readFileSync(envPath, 'utf8');
  const envLines = envContent.split('\n');
  
  for (const line of envLines) {
    if (line.startsWith('MONGODB_URI=')) {
      mongoUri = line.substring('MONGODB_URI='.length).trim();
      break;
    }
  }
} else {
  console.error('.env file not found!');
  process.exit(1);
}

if (!mongoUri) {
  console.error('MONGODB_URI is not defined in the .env file');
  process.exit(1);
}

// Define schemas for models (similar to your model files)
const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  membershipPlan: {
    type: String,
    enum: ['basic', 'pro'],
    default: 'basic'
  },
  membershipStartDate: {
    type: Date,
    default: Date.now
  },
  membershipExpiryDate: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add comparePassword method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const timezoneConfigSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timezones: [
    {
      name: String,
      city: String,
      country: String,
      offset: String,
      identifier: {
        type: String,
        required: true
      },
      workingHoursStart: {
        type: String,
        default: '09:00'
      },
      workingHoursEnd: {
        type: String,
        default: '17:00'
      },
      color: String
    }
  ],
  isDefault: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create models
const User = mongoose.model('User', userSchema);
const TimezoneConfig = mongoose.model('TimezoneConfig', timezoneConfigSchema);

// Demo user data
const demoUsers = [
  {
    fullName: 'Demo User',
    email: 'demo@example.com',
    password: 'password123', // Will be hashed before saving
    membershipPlan: 'basic'
  },
  {
    fullName: 'Pro User',
    email: 'pro@example.com',
    password: 'password123', // Will be hashed before saving
    membershipPlan: 'pro',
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
    await mongoose.connect(mongoUri);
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
