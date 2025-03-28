import express from 'express';
import { users } from '../data/users.js';

const router = express.Router();

// Get user profile
router.get('/profile', (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find user
    const user = users.find(user => user.id === userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Return user data without password
    const { password, ...userWithoutPassword } = user;
    
    res.status(200).json({ user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
