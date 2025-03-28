import Meeting from '../models/Meeting.js';
import TimezoneConfig from '../models/TimezoneConfig.js';

// Get all meetings for the authenticated user
export const getMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({ user: req.user.id })
      .sort({ startDateTime: 1 });
    
    return res.json(meetings);
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get meetings for a specific timezone configuration
export const getMeetingsByConfig = async (req, res) => {
  try {
    const configId = req.params.configId;
    
    // Verify the timezone config exists and belongs to the user
    const config = await TimezoneConfig.findOne({ 
      _id: configId,
      user: req.user.id
    });
    
    if (!config) {
      return res.status(404).json({ message: 'Timezone configuration not found' });
    }
    
    const meetings = await Meeting.find({ 
      user: req.user.id,
      timezoneConfig: configId
    }).sort({ startDateTime: 1 });
    
    return res.json(meetings);
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get a specific meeting by ID
export const getMeetingById = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    // Check if meeting belongs to the authenticated user
    if (meeting.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    return res.json(meeting);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    return res.status(500).json({ message: 'Server error' });
  }
};

// Create a new meeting
export const createMeeting = async (req, res) => {
  try {
    const { title, startDateTime, endDateTime, color, timezoneConfig } = req.body;
    
    // Validate required fields
    if (!title || !startDateTime || !endDateTime || !timezoneConfig) {
      return res.status(400).json({ message: 'Required fields missing' });
    }
    
    // Validate times
    if (new Date(startDateTime) >= new Date(endDateTime)) {
      return res.status(400).json({ message: 'Start time must be before end time' });
    }
    
    // Verify the timezone config exists and belongs to the user
    const config = await TimezoneConfig.findOne({ 
      _id: timezoneConfig,
      user: req.user.id
    });
    
    if (!config) {
      return res.status(404).json({ message: 'Timezone configuration not found' });
    }
    
    // Create new meeting
    const newMeeting = new Meeting({
      user: req.user.id,
      title,
      startDateTime,
      endDateTime,
      color: color || '#93C5FD',
      timezoneConfig
    });
    
    const meeting = await newMeeting.save();
    
    return res.status(201).json(meeting);
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Update an existing meeting
export const updateMeeting = async (req, res) => {
  try {
    const { title, startDateTime, endDateTime, color } = req.body;
    
    // Find the meeting
    let meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    // Check if meeting belongs to the authenticated user
    if (meeting.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Validate times if both are provided
    if (startDateTime && endDateTime && new Date(startDateTime) >= new Date(endDateTime)) {
      return res.status(400).json({ message: 'Start time must be before end time' });
    }
    
    // Update meeting fields
    if (title) meeting.title = title;
    if (startDateTime) meeting.startDateTime = startDateTime;
    if (endDateTime) meeting.endDateTime = endDateTime;
    if (color) meeting.color = color;
    
    meeting.updatedAt = Date.now();
    
    // Save updated meeting
    await meeting.save();
    
    return res.json(meeting);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    return res.status(500).json({ message: 'Server error' });
  }
};

// Delete a meeting
export const deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    // Check if meeting belongs to the authenticated user
    if (meeting.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await meeting.deleteOne();
    
    return res.json({ message: 'Meeting deleted' });
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    return res.status(500).json({ message: 'Server error' });
  }
};
