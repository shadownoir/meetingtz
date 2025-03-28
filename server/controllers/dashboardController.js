import User from '../models/User.js';
import TimezoneConfig from '../models/TimezoneConfig.js';
import UserActivity from '../models/UserActivity.js';

/**
 * Get dashboard statistics for the authenticated user
 * @route GET /api/dashboard/stats
 * @access Private
 */
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get count of saved timezone configurations
    const savedTimezoneSetCount = await TimezoneConfig.countDocuments({ user: userId });
    
    // Get count of favorite timezone configurations (marked as default)
    const activeFavoritesCount = await TimezoneConfig.countDocuments({ 
      user: userId, 
      isDefault: true 
    });
    
    // Get count of recent sessions/activities in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSessionsCount = await UserActivity.countDocuments({
      user: userId,
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    // Get last active date from activity log
    const lastActivity = await UserActivity.findOne({
      user: userId
    }).sort({ createdAt: -1 }).limit(1);
    
    const lastActiveDate = lastActivity ? lastActivity.createdAt : null;
    
    // Return all statistics
    res.json({
      savedTimezoneSetCount,
      activeFavoritesCount,
      recentSessionsCount,
      lastActiveDate
    });
  } catch (error) {
    console.error('Error retrieving dashboard statistics:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
