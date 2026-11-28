import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import UserSettings from '../models/UserSettings.js';
import { validateSettingsBody } from '../middleware/validation.js';

const router = express.Router();

// Get user settings
router.get('/', verifyToken, async (req, res) => {
  try {
    let settings = await UserSettings.findOne({ user: req.user.id });
    
    if (!settings) {
      // Create default settings if none exist
      settings = new UserSettings({
        user: req.user.id,
        theme: 'light',
        defaultWorkingHoursStart: '09:00',
        defaultWorkingHoursEnd: '17:00',
        showWeekends: true,
        weekendDays: [0, 6], // Default to Sunday and Saturday
        timeFormat: '24h',
        notifications: true
      });
      
      await settings.save();
    }
    
    res.json({ settings });
  } catch (error) {
    console.error('Error fetching user settings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user settings
router.put('/', verifyToken, validateSettingsBody, async (req, res) => {
  try {
    const {
      theme,
      defaultWorkingHoursStart,
      defaultWorkingHoursEnd,
      showWeekends,
      weekendDays,
      timeFormat,
      notifications
    } = req.body;
    
    // Find and update or create if not exists
    let settings = await UserSettings.findOne({ user: req.user.id });
    
    if (settings) {
      // Update existing settings
      settings.theme = theme || settings.theme;
      settings.defaultWorkingHoursStart = defaultWorkingHoursStart || settings.defaultWorkingHoursStart;
      settings.defaultWorkingHoursEnd = defaultWorkingHoursEnd || settings.defaultWorkingHoursEnd;
      settings.showWeekends = showWeekends !== undefined ? showWeekends : settings.showWeekends;
      settings.weekendDays = weekendDays || settings.weekendDays;
      settings.timeFormat = timeFormat || settings.timeFormat;
      settings.notifications = notifications !== undefined ? notifications : settings.notifications;
    } else {
      // Create new settings
      settings = new UserSettings({
        user: req.user.id,
        theme,
        defaultWorkingHoursStart,
        defaultWorkingHoursEnd,
        showWeekends,
        weekendDays: weekendDays || [0, 6],
        timeFormat,
        notifications
      });
    }
    
    await settings.save();
    
    res.json({ settings, message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Error updating user settings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
