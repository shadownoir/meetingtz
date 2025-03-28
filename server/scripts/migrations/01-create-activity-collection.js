/**
 * Migration: Create UserActivity collection
 * 
 * This migration creates the UserActivity collection for tracking user interactions
 * with the application, which is used to generate dashboard statistics.
 */

export const up = async (db) => {
  try {
    // Create the UserActivity collection with schema validation
    await db.createCollection('useractivities', {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['user', 'activityType', 'createdAt'],
          properties: {
            user: {
              bsonType: 'objectId',
              description: 'Must be an ObjectId and is required'
            },
            activityType: {
              bsonType: 'string',
              enum: ['login', 'timezone_view', 'timezone_create', 'timezone_update', 'timezone_delete', 'settings_update'],
              description: 'Must be a string enum value and is required'
            },
            details: {
              bsonType: 'object',
              description: 'Must be an object if provided'
            },
            createdAt: {
              bsonType: 'date',
              description: 'Must be a date and is required'
            }
          }
        }
      }
    });

    // Create indexes for faster queries
    await db.collection('useractivities').createIndex({ user: 1, createdAt: -1 });
    await db.collection('useractivities').createIndex({ user: 1, activityType: 1, createdAt: -1 });
    await db.collection('useractivities').createIndex({ createdAt: 1 }, { expireAfterSeconds: 15552000 }); // Auto-expire after 180 days

    console.log('Created UserActivity collection with indexes');
    return true;
  } catch (error) {
    console.error('Error creating UserActivity collection:', error);
    return false;
  }
};

export const down = async (db) => {
  try {
    await db.collection('useractivities').drop();
    console.log('Dropped UserActivity collection');
    return true;
  } catch (error) {
    console.error('Error dropping UserActivity collection:', error);
    return false;
  }
};

export const description = 'Create UserActivity collection for tracking user interactions';
