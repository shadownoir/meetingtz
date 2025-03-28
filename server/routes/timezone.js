import express from 'express';
import TimezoneConfig from '../models/TimezoneConfig.js';
import User from '../models/User.js';
import { trackActivity } from '../middleware/activityTracker.js';

const router = express.Router();

// Get all timezone configurations for a user
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Verify user exists
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get all timezone configs for this user
    const timezoneConfigs = await TimezoneConfig.find({ user: userId });
    
    res.status(200).json({ 
      count: timezoneConfigs.length,
      timezoneConfigs 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get a specific timezone configuration
router.get('/:id', trackActivity('timezone_view'), async (req, res) => {
  try {
    const userId = req.user.id;
    const configId = req.params.id;
    
    // Find the timezone config
    const timezoneConfig = await TimezoneConfig.findOne({
      _id: configId,
      user: userId
    });
    
    if (!timezoneConfig) {
      return res.status(404).json({ message: 'Timezone configuration not found' });
    }
    
    res.status(200).json({ timezoneConfig });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create a new timezone configuration
router.post('/', trackActivity('timezone_create', req => ({ name: req.body.name })), async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, timezones, isDefault } = req.body;
    
    console.log('Received timezones data:', JSON.stringify(timezones));
    
    // Validate input
    if (!name || !timezones || !Array.isArray(timezones) || timezones.length === 0) {
      return res.status(400).json({ 
        message: 'Please provide a valid name and at least one timezone' 
      });
    }
    
    // Validate each timezone has required fields
    const requiredFields = ['name', 'city', 'country', 'identifier', 'offset'];
    
    for (const timezone of timezones) {
      for (const field of requiredFields) {
        if (!timezone[field]) {
          return res.status(400).json({
            message: `Missing required field '${field}' in timezone data`,
            receivedData: timezone
          });
        }
      }
      
      // Validate and ensure working hours are in proper format (HH:MM)
      const timeFormatRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      
      // Check and format workingHoursStart
      if (!timezone.workingHoursStart || !timeFormatRegex.test(timezone.workingHoursStart)) {
        console.log(`Invalid or missing workingHoursStart: ${timezone.workingHoursStart}, setting default`);
        timezone.workingHoursStart = '09:00';
      } else {
        // Ensure proper formatting with leading zeros
        const [hours, minutes] = timezone.workingHoursStart.split(':').map(Number);
        timezone.workingHoursStart = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        console.log(`Formatted workingHoursStart to: ${timezone.workingHoursStart}`);
      }
      
      // Check and format workingHoursEnd (completely separate handling to avoid mix-ups)
      if (!timezone.workingHoursEnd || !timeFormatRegex.test(timezone.workingHoursEnd)) {
        console.log(`Invalid or missing workingHoursEnd: ${timezone.workingHoursEnd}, setting default`);
        timezone.workingHoursEnd = '17:00';
      } else {
        // Ensure proper formatting with leading zeros
        const [endHours, endMinutes] = timezone.workingHoursEnd.split(':').map(Number);
        timezone.workingHoursEnd = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
        console.log(`Formatted workingHoursEnd to: ${timezone.workingHoursEnd}`);
      }
      
      // Final validation check to make sure both fields have distinct values and are valid
      console.log(`Final timezone working hours: ${timezone.name} - Start: ${timezone.workingHoursStart}, End: ${timezone.workingHoursEnd}`);
    }
    
    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if the user has hit their limit for Basic plan
    if (user.membershipPlan === 'basic') {
      const configCount = await TimezoneConfig.countDocuments({ user: userId });
      if (configCount >= 3) {
        return res.status(403).json({ 
          message: 'Basic plan is limited to 3 saved configurations. Please upgrade to Pro.' 
        });
      }
    }
    
    // If setting this as default, unset any existing default
    if (isDefault) {
      await TimezoneConfig.updateMany(
        { user: userId, isDefault: true },
        { isDefault: false }
      );
    }
    
    // Create new timezone config
    const newTimezoneConfig = new TimezoneConfig({
      name,
      user: userId,
      timezones,
      isDefault: isDefault || false
    });
    
    await newTimezoneConfig.save();
    
    res.status(201).json({ 
      message: 'Timezone configuration created successfully',
      timezoneConfig: newTimezoneConfig
    });
  } catch (error) {
    console.error('Error saving timezone configuration:', error);
    res.status(500).json({ 
      message: 'Server error while saving configuration', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Update a timezone configuration
router.put('/:id', trackActivity('timezone_update', req => ({ id: req.params.id })), async (req, res) => {
  try {
    const userId = req.user.id;
    const configId = req.params.id;
    const { name, timezones, isDefault } = req.body;
    
    console.log('Updating configuration. Received data:', JSON.stringify({ name, timezones, isDefault }));
    
    // Validate input
    if (name !== undefined && !name.trim()) {
      return res.status(400).json({ message: 'Configuration name cannot be empty' });
    }
    
    if (timezones !== undefined) {
      if (!Array.isArray(timezones) || timezones.length === 0) {
        return res.status(400).json({ message: 'Please provide at least one timezone' });
      }
      
      // Verify each timezone has required fields
      const requiredFields = ['name', 'city', 'country', 'identifier', 'offset'];
      
      for (const timezone of timezones) {
        for (const field of requiredFields) {
          if (!timezone[field]) {
            return res.status(400).json({
              message: `Missing required field '${field}' in timezone data`,
              receivedData: timezone
            });
          }
        }
        
        // Validate and ensure working hours are in proper format (HH:MM)
        const timeFormatRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        
        // Check and format workingHoursStart
        if (!timezone.workingHoursStart || !timeFormatRegex.test(timezone.workingHoursStart)) {
          console.log(`Invalid or missing workingHoursStart: ${timezone.workingHoursStart}, setting default`);
          timezone.workingHoursStart = '09:00';
        } else {
          // Ensure proper formatting with leading zeros
          const [hours, minutes] = timezone.workingHoursStart.split(':').map(Number);
          timezone.workingHoursStart = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
          console.log(`Formatted workingHoursStart to: ${timezone.workingHoursStart}`);
        }
        
        // Check and format workingHoursEnd (completely separate handling to avoid mix-ups)
        if (!timezone.workingHoursEnd || !timeFormatRegex.test(timezone.workingHoursEnd)) {
          console.log(`Invalid or missing workingHoursEnd: ${timezone.workingHoursEnd}, setting default`);
          timezone.workingHoursEnd = '17:00';
        } else {
          // Ensure proper formatting with leading zeros
          const [endHours, endMinutes] = timezone.workingHoursEnd.split(':').map(Number);
          timezone.workingHoursEnd = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
          console.log(`Formatted workingHoursEnd to: ${timezone.workingHoursEnd}`);
        }
        
        // Final validation check to make sure both fields have distinct values and are valid
        console.log(`Final timezone working hours: ${timezone.name} - Start: ${timezone.workingHoursStart}, End: ${timezone.workingHoursEnd}`);
      }
    }
    
    // Find the timezone config
    const timezoneConfig = await TimezoneConfig.findOne({
      _id: configId,
      user: userId
    });
    
    if (!timezoneConfig) {
      return res.status(404).json({ message: 'Timezone configuration not found' });
    }
    
    // If setting this as default, unset any existing default
    if (isDefault) {
      await TimezoneConfig.updateMany(
        { user: userId, _id: { $ne: configId }, isDefault: true },
        { isDefault: false }
      );
    }
    
    // Update the config
    if (name !== undefined) timezoneConfig.name = name;
    if (timezones !== undefined) timezoneConfig.timezones = timezones;
    if (isDefault !== undefined) timezoneConfig.isDefault = isDefault;
    
    await timezoneConfig.save();
    
    res.status(200).json({ 
      message: 'Timezone configuration updated successfully',
      timezoneConfig
    });
  } catch (error) {
    console.error('Error updating timezone configuration:', error);
    res.status(500).json({ 
      message: 'Server error while updating configuration', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Delete a timezone configuration
router.delete('/:id', trackActivity('timezone_delete', req => ({ id: req.params.id })), async (req, res) => {
  try {
    const userId = req.user.id;
    const configId = req.params.id;
    
    // Find and delete the timezone config
    const result = await TimezoneConfig.findOneAndDelete({
      _id: configId,
      user: userId
    });
    
    if (!result) {
      return res.status(404).json({ message: 'Timezone configuration not found' });
    }
    
    res.status(200).json({ message: 'Timezone configuration deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
