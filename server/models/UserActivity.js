import mongoose from 'mongoose';

// Define UserActivity schema to track user interactions
const userActivitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: ['login', 'timezone_view', 'timezone_create', 'timezone_update', 'timezone_delete', 'settings_update'],
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true // Add index for faster queries on date
  }
});

// Create compound index for more efficient dashboard queries
userActivitySchema.index({ user: 1, activityType: 1, createdAt: -1 });

const UserActivity = mongoose.model('UserActivity', userActivitySchema);

export default UserActivity;
