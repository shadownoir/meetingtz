import mongoose from 'mongoose';

// Define schema for a single timezone
const timezoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  city: {
    type: String,
    required: true,
    trim: true
  },
  country: {
    type: String,
    required: true,
    trim: true
  },
  identifier: {
    type: String,
    required: true
  },
  offset: {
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
  color: {
    type: String,
    default: '#3B82F6'
  }
});

// Schema for a saved timezone configuration
const timezoneConfigSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timezones: [timezoneSchema],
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

const TimezoneConfig = mongoose.model('TimezoneConfig', timezoneConfigSchema);

export default TimezoneConfig;
