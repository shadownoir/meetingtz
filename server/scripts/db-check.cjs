const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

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

console.log('Attempting to connect to MongoDB...');
console.log(`Connection string: ${mongoUri}`);

mongoose.connect(mongoUri)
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
