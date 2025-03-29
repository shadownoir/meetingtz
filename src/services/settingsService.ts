import { UserSettings, UserSettingsUpdate, DEFAULT_SETTINGS } from '../types/settings';
import axios from 'axios';

// API base URL
const API_URL = 'http://localhost:5000/api';

// Helper to include auth token in requests
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token.trim()}` } : {};
};

// Custom error class for authentication errors
export class AuthenticationError extends Error {
  constructor(message = 'Authentication required') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export const settingsService = {
  // Get settings for a user
  async getUserSettings(userId: string): Promise<UserSettings> {
    try {
      // Make a real API call to fetch user settings
      const response = await axios.get(`${API_URL}/user/settings`, {
        headers: getAuthHeader()
      });
      
      // Transform backend model to frontend model
      const backendSettings = response.data.settings;
      return {
        id: backendSettings._id || `settings_${userId}`,
        userId: userId,
        theme: backendSettings.theme || DEFAULT_SETTINGS.theme,
        timeFormat: backendSettings.timeFormat || DEFAULT_SETTINGS.timeFormat,
        defaultStartTime: backendSettings.defaultWorkingHoursStart || DEFAULT_SETTINGS.defaultStartTime,
        defaultEndTime: backendSettings.defaultWorkingHoursEnd || DEFAULT_SETTINGS.defaultEndTime,
        weekendDays: backendSettings.weekendDays || DEFAULT_SETTINGS.weekendDays,
        browserNotifications: backendSettings.notifications || DEFAULT_SETTINGS.browserNotifications,
        createdAt: backendSettings.createdAt || new Date().toISOString(),
        updatedAt: backendSettings.updatedAt || new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching user settings:', error);
      
      // Check if it's an authentication error (401)
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        // Throw a specific authentication error that can be caught by the UI
        throw new AuthenticationError('User authentication required to fetch settings');
      }
      
      // Fall back to default settings for other errors
      const now = new Date().toISOString();
      return {
        id: `settings_${userId}_${Date.now()}`,
        userId,
        ...DEFAULT_SETTINGS,
        createdAt: now,
        updatedAt: now
      };
    }
  },
  
  // Update user settings
  async updateUserSettings(userId: string, updates: UserSettingsUpdate): Promise<UserSettings> {
    try {
      // Transform frontend model to backend model
      const backendUpdates = {
        theme: updates.theme,
        timeFormat: updates.timeFormat,
        defaultWorkingHoursStart: updates.defaultStartTime,
        defaultWorkingHoursEnd: updates.defaultEndTime,
        weekendDays: updates.weekendDays,
        notifications: updates.browserNotifications
      };
      
      // Make a real API call to update settings
      const response = await axios.put(`${API_URL}/user/settings`, backendUpdates, {
        headers: getAuthHeader()
      });
      
      // Transform the response back to frontend model
      const backendSettings = response.data.settings;
      return {
        id: backendSettings._id || `settings_${userId}`,
        userId: userId,
        theme: backendSettings.theme || DEFAULT_SETTINGS.theme,
        timeFormat: backendSettings.timeFormat || DEFAULT_SETTINGS.timeFormat,
        defaultStartTime: backendSettings.defaultWorkingHoursStart || DEFAULT_SETTINGS.defaultStartTime,
        defaultEndTime: backendSettings.defaultWorkingHoursEnd || DEFAULT_SETTINGS.defaultEndTime,
        weekendDays: backendSettings.weekendDays || DEFAULT_SETTINGS.weekendDays,
        browserNotifications: backendSettings.notifications || DEFAULT_SETTINGS.browserNotifications,
        createdAt: backendSettings.createdAt || new Date().toISOString(),
        updatedAt: backendSettings.updatedAt || new Date().toISOString()
      };
    } catch (error) {
      console.error('Error updating user settings:', error);
      
      // Check if it's an authentication error (401)
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        throw new AuthenticationError('User authentication required to update settings');
      }
      
      throw new Error('Failed to update user settings');
    }
  },
  
  // In a real-world scenario, we would have an endpoint to sync settings
  async syncUserSettings(userId: string, token: string): Promise<UserSettings> {
    try {
      // This now just calls getUserSettings since we're using the real API
      return this.getUserSettings(userId);
    } catch (error) {
      // Pass through authentication errors
      if (error instanceof AuthenticationError) {
        throw error;
      }
      
      // Fall back to default settings for other errors
      console.error('Error syncing user settings:', error);
      const now = new Date().toISOString();
      return {
        id: `settings_${userId}_${Date.now()}`,
        userId,
        ...DEFAULT_SETTINGS,
        createdAt: now,
        updatedAt: now
      };
    }
  }
};
