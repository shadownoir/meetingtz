import express from 'express';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import { validateEmailBody } from '../middleware/validation.js';
import { limiters } from '../middleware/security.js';

const router = express.Router();

/**
 * @route   POST /api/newsletter/subscribe
 * @desc    Subscribe to the newsletter
 * @access  Public
 */
router.post('/subscribe', limiters.newsletter, validateEmailBody, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // Check if email already exists
    let subscriber = await NewsletterSubscriber.findOne({ email });
    
    if (subscriber) {
      // If found but not active, reactivate it
      if (!subscriber.isActive) {
        subscriber.isActive = true;
        await subscriber.save();
        return res.status(200).json({ 
          success: true, 
          message: 'Subscription reactivated successfully' 
        });
      }
      // Already subscribed and active
      return res.status(400).json({ 
        success: false, 
        message: 'This email is already subscribed to our newsletter' 
      });
    }

    // Create new subscriber
    subscriber = new NewsletterSubscriber({ email });
    await subscriber.save();

    res.status(201).json({ 
      success: true, 
      message: 'Successfully subscribed to newsletter' 
    });
  } catch (error) {
    console.error('Newsletter subscription error:', error.message);
    
    // Invalid input (e.g. malformed email) is a client error, not a server error
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a valid email address' 
      });
    }

    // Handle duplicate key error separately
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'This email is already subscribed to our newsletter' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Server error. Please try again later.' 
    });
  }
});

/**
 * @route   POST /api/newsletter/unsubscribe
 * @desc    Unsubscribe from the newsletter (soft delete)
 * @access  Public
 */
router.post('/unsubscribe', limiters.newsletter, validateEmailBody, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // Find and update subscription status
    const subscriber = await NewsletterSubscriber.findOne({ email });
    
    if (subscriber) {
      subscriber.isActive = false;
      await subscriber.save();
    }

    res.status(200).json({ 
      success: true, 
      message: 'Successfully unsubscribed from newsletter' 
    });
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error. Please try again later.' 
    });
  }
});

export default router;
