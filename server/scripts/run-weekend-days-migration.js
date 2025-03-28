import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import * as weekendDaysMigration from './migrations/02-add-weekend-days-to-settings.js';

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

async function runMigration() {
  try {
    console.log('Starting weekend days migration...');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    
    // Get database instance
    const db = mongoose.connection.db;
    
    // Run the migration
    console.log(`Running migration: ${weekendDaysMigration.description}`);
    const success = await weekendDaysMigration.up(db);
    
    if (success) {
      console.log('Migration completed successfully');
    } else {
      console.error('Migration failed');
    }
    
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    
  } catch (error) {
    console.error('Migration Error:', error);
    process.exit(1);
  }
}

runMigration();
