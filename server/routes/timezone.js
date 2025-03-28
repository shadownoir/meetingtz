import express from 'express';
import TimezoneConfig from '../models/TimezoneConfig.js';
import User from '../models/User.js';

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
router.get('/:id', async (req, res) => {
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
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, timezones, isDefault } = req.body;
    
    // Validate input
    if (!name || !timezones || !Array.isArray(timezones) || timezones.length === 0) {
      return res.status(400).json({ 
        message: 'Please provide a valid name and at least one timezone' 
      });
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
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update a timezone configuration
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const configId = req.params.id;
    const { name, timezones, isDefault } = req.body;
    
    // Find the timezone config
    const timezoneConfig = await TimezoneConfig.findOne({
      _id: configId,
      user: userId
    });
    
    if (!timezoneConfig) {
      return res.status(404).json({ message: 'Timezone configuration not found' });
    }
    
    // Update fields
    if (name) timezoneConfig.name = name;
    if (timezones && Array.isArray(timezones) && timezones.length > 0) {
      timezoneConfig.timezones = timezones;
    }
    
    // Handle default flag
    if (isDefault) {
      // Unset any existing default first
      await TimezoneConfig.updateMany(
        { user: userId, isDefault: true, _id: { $ne: configId } },
        { isDefault: false }
      );
      timezoneConfig.isDefault = true;
    } else if (isDefault === false) {
      timezoneConfig.isDefault = false;
    }
    
    timezoneConfig.updatedAt = new Date();
    await timezoneConfig.save();
    
    res.status(200).json({ 
      message: 'Timezone configuration updated successfully',
      timezoneConfig
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete a timezone configuration
router.delete('/:id', async (req, res) => {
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
