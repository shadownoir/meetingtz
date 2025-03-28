import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { trackActivity } from '../middleware/activityTracker.js';

const router = express.Router();

// Register a new user
router.post('/register', async (req, res) => {
  try {
    console.log('Register request received:', req.body);
    
    const { fullName, email, password } = req.body;

    // Validate input
    if (!fullName || !email || !password) {
      console.log('Missing required fields');
      return res.status(400).json({ message: 'Please provide all required fields: fullName, email, password' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    
    if (userExists) {
      console.log('User already exists:', email);
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
      membershipPlan: 'basic',
      membershipStartDate: new Date(),
      membershipExpiryDate: null // Null for basic plan as it doesn't expire
    });

    // Save user to database
    await newUser.save();
    console.log('User registered successfully:', newUser._id);

    // Create and assign a token
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not defined');
      return res.status(500).json({ message: 'Server configuration error' });
    }
    
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email }, 
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Return user data without password and token
    const userResponse = {
      id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      membershipPlan: newUser.membershipPlan,
      membershipStartDate: newUser.membershipStartDate,
      membershipExpiryDate: newUser.membershipExpiryDate,
      createdAt: newUser.createdAt
    };
    
    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse,
      token
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      console.log('Missing required fields');
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await user.comparePassword(password);
    
    if (!validPassword) {
      console.log('Invalid password for user:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create and assign a token
    const token = jwt.sign(
      { id: user._id, email: user.email }, 
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    console.log('User logged in successfully:', user._id);

    // Return user data without password and token
    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      membershipPlan: user.membershipPlan,
      membershipStartDate: user.membershipStartDate,
      membershipExpiryDate: user.membershipExpiryDate,
      createdAt: user.createdAt
    };
    
    // Set req.user for the activity tracker middleware
    req.user = { id: user._id };
    
    // Track login activity
    await trackActivity('login')(req, res, () => {
      // Send response after activity is tracked
      res.status(200).json({
        message: 'Login successful',
        user: userResponse,
        token
      });
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
