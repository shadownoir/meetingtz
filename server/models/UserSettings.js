import mongoose from 'mongoose';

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
  weekendDays: {
    type: [Number],
    default: [0, 6]  // Default to Sunday (0) and Saturday (6)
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

const UserSettings = mongoose.model('UserSettings', userSettingsSchema);

export default UserSettings;
