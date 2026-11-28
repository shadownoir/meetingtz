import express from 'express';
import User from '../models/User.js';
import { validateProfileUpdate } from '../middleware/validation.js';
import { limiters } from '../middleware/security.js';

const router = express.Router();

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Return user data without password
    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      membershipPlan: user.membershipPlan,
      membershipStartDate: user.membershipStartDate,
      membershipExpiryDate: user.membershipExpiryDate,
      createdAt: user.createdAt
    };
    
    res.status(200).json({ user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', validateProfileUpdate, async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName } = req.body;
    
    // Find and update user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update fields
    if (fullName) user.fullName = fullName;
    
    await user.save();
    
    // Return updated user data
    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      membershipPlan: user.membershipPlan,
      membershipStartDate: user.membershipStartDate,
      membershipExpiryDate: user.membershipExpiryDate,
      createdAt: user.createdAt
    };
    
    res.status(200).json({ message: 'Profile updated successfully', user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Upgrade to Pro plan
// NOTE: MeetingTZ is free. The Pro upgrade (and the checkout UI that calls this route)
// is an intentional demonstration of a SaaS-style flow. No payment is required or processed.
// It only changes the caller's own plan flag. It is NOT a payment or authorization mechanism:
// do not build real entitlements on it. Set ENABLE_DEMO_UPGRADE=false to disable it.
router.post('/upgrade-to-pro', limiters.upgrade, async (req, res) => {
  try {
    if (process.env.ENABLE_DEMO_UPGRADE === 'false') {
      return res.status(403).json({ message: 'The demonstration upgrade is disabled on this server' });
    }
    const userId = req.user.id;
    
    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // If already pro, return error
    if (user.membershipPlan === 'pro') {
      return res.status(400).json({ message: 'User already has a Pro plan' });
    }
    
    // Set pro plan details
    user.membershipPlan = 'pro';
    user.membershipStartDate = new Date();
    
    // Set expiration date to 30 days from now
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    user.membershipExpiryDate = expiryDate;
    
    await user.save();
    
    // Return updated user data
    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      membershipPlan: user.membershipPlan,
      membershipStartDate: user.membershipStartDate,
      membershipExpiryDate: user.membershipExpiryDate,
      createdAt: user.createdAt
    };
    
    res.status(200).json({ 
      message: 'Successfully upgraded to Pro plan (simulated: no payment was processed)',
      simulated: true,
      user: userResponse 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
