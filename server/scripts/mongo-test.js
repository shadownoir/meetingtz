const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Directly read the .env file
const envPath = path.join(__dirname, '..', '.env');
console.log(`Looking for .env file at: ${envPath}`);

if (fs.existsSync(envPath)) {
  console.log('.env file found!');
  dotenv.config({ path: envPath });
} else {
  console.error('.env file not found!');
  process.exit(1);
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not defined in the .env file');
  process.exit(1);
}

console.log('Attempting to connect to MongoDB...');
console.log(`Connection string: ${MONGODB_URI}`);

mongoose.connect(MONGODB_URI)
  .then(conn => {
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log('Connection test successful!');
    
    return conn.connection.db.listCollections().toArray();
  })
  .then(collections => {
    console.log('\nExisting collections:');
    
    if (collections.length === 0) {
      console.log('No collections found. Database is empty.');
    } else {
      collections.forEach(collection => {
        console.log(`- ${collection.name}`);
      });
    }
    
    return mongoose.disconnect();
  })
  .then(() => {
    console.log('\nDisconnected from MongoDB');
  })
  .catch(error => {
    console.error('MongoDB Connection Error:', error);
    process.exit(1);
  });
