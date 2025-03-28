import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { users, MEMBERSHIP_PLANS } from '../data/users.js';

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
    const userExists = users.find(user => user.email === email);
    
    if (userExists) {
      console.log('User already exists:', email);
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = {
      id: uuidv4(),
      fullName,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      // Add membership plan info - default to basic plan
      membershipPlan: MEMBERSHIP_PLANS.BASIC,
      membershipStartDate: new Date().toISOString(),
      membershipExpiryDate: null // Null for basic plan as it doesn't expire
    };

    // Add user to our "database"
    users.push(newUser);
    console.log('User registered successfully:', newUser.id);

    // Create and assign a token
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not defined');
      return res.status(500).json({ message: 'Server configuration error' });
    }
    
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email }, 
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Return user data without password and token
    const { password: _, ...userWithoutPassword } = newUser;
    
    res.status(201).json({
      message: 'User registered successfully',
      user: userWithoutPassword,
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
    const user = users.find(user => user.email === email);
    
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      console.log('Invalid password for user:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create and assign a token
    const token = jwt.sign(
      { id: user.id, email: user.email }, 
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    console.log('User logged in successfully:', user.id);

    // Return user data without password and token
    const { password: _, ...userWithoutPassword } = user;
    
    res.status(200).json({
      message: 'Login successful',
      user: userWithoutPassword,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
