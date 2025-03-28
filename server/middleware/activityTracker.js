import UserActivity from '../models/UserActivity.js';

/**
 * Middleware to log user activity in the system
 * @param {string} activityType - Type of activity being performed
 * @param {Function} detailsExtractor - Optional function to extract details from request
 * @returns {Function} Express middleware
 */
export const trackActivity = (activityType, detailsExtractor = null) => {
  return async (req, res, next) => {
    // Store the original end function
    const originalEnd = res.end;
    
    // Override the end function
    res.end = async function(...args) {
      try {
        // Only track activity for successful responses
        if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
          const details = detailsExtractor ? detailsExtractor(req) : {};
          
          // Create activity record
          await UserActivity.create({
            user: req.user.id,
            activityType,
            details,
            createdAt: new Date()
          });
        }
      } catch (error) {
        // Log error but don't block the response
        console.error('Error tracking user activity:', error);
      } finally {
        // Call the original end function
        originalEnd.apply(this, args);
      }
    };
    
    next();
  };
};
