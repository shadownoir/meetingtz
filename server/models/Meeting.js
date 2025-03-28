import mongoose from 'mongoose';
const Schema = mongoose.Schema;

const MeetingSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  startDateTime: {
    type: Date,
    required: true
  },
  endDateTime: {
    type: Date,
    required: true
  },
  color: {
    type: String,
    default: '#93C5FD'
  },
  timezoneConfig: {
    type: Schema.Types.ObjectId,
    ref: 'TimezoneConfig',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

const Meeting = mongoose.model('Meeting', MeetingSchema);

export default Meeting;
