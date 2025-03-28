import { UserSettings, UserSettingsUpdate, DEFAULT_SETTINGS } from '../types/settings';
import axios from 'axios';

// API base URL - would point to your actual backend in production
const API_URL = 'http://localhost:3001/api';

// For development/demo purposes, we're simulating a database with localStorage
// In a real app, this would be replaced with actual API calls to your backend
class SettingsDatabase {
  private tableName: string = 'user_settings';
  private db: Record<string, UserSettings> = {};
  
  constructor() {
    // Initialize from localStorage to simulate database persistence
    try {
      const storedData = localStorage.getItem(this.tableName);
      if (storedData) {
        this.db = JSON.parse(storedData);
      }
    } catch (e) {
      console.error('Error initializing settings database:', e);
    }
  }
  
  // Save to "database"
  private save(): void {
    localStorage.setItem(this.tableName, JSON.stringify(this.db));
  }
  
  // Create a new settings record
  create(settings: UserSettings): UserSettings {
    this.db[settings.userId] = settings;
    this.save();
    return settings;
  }
  
  // Get settings by user ID
  getByUserId(userId: string): UserSettings | null {
    return this.db[userId] || null;
  }
  
  // Update settings
  update(userId: string, updates: UserSettingsUpdate): UserSettings {
    if (!this.db[userId]) {
      throw new Error('Settings not found for user');
    }
    
    this.db[userId] = {
      ...this.db[userId],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    this.save();
    return this.db[userId];
  }
  
  // Delete settings
  delete(userId: string): void {
    delete this.db[userId];
    this.save();
  }
}

// Initialize our simulated database
const settingsDB = new SettingsDatabase();

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const settingsService = {
  // Get settings for a user
  async getUserSettings(userId: string): Promise<UserSettings> {
    try {
      // In a real app, this would be:
      // const response = await axios.get(`${API_URL}/settings/${userId}`);
      // return response.data;
      
      await delay(300); // Simulate network delay
      
      // Check if user already has settings
      const existingSettings = settingsDB.getByUserId(userId);
      if (existingSettings) {
        return existingSettings;
      }
      
      // Create default settings for first-time users
      const now = new Date().toISOString();
      const newSettings: UserSettings = {
        id: `settings_${userId}_${Date.now()}`,
        userId,
        ...DEFAULT_SETTINGS,
        createdAt: now,
        updatedAt: now
      };
      
      // Save to our "database"
      return settingsDB.create(newSettings);
    } catch (error) {
      console.error('Error fetching user settings:', error);
      throw new Error('Failed to fetch user settings');
    }
  },
  
  // Update user settings
  async updateUserSettings(userId: string, updates: UserSettingsUpdate): Promise<UserSettings> {
    try {
      // In a real app, this would be:
      // const response = await axios.patch(`${API_URL}/settings/${userId}`, updates);
      // return response.data;
      
      await delay(300); // Simulate network delay
      
      // Ensure user has settings
      const existingSettings = settingsDB.getByUserId(userId);
      if (!existingSettings) {
        return this.getUserSettings(userId);
      }
      
      // Update settings in our "database"
      return settingsDB.update(userId, updates);
    } catch (error) {
      console.error('Error updating user settings:', error);
      throw new Error('Failed to update user settings');
    }
  },
  
  // In a real-world scenario, we would have an endpoint to sync settings
  async syncUserSettings(userId: string, token: string): Promise<UserSettings> {
    try {
      // In a real app, this would be:
      // const response = await axios.get(`${API_URL}/settings/${userId}/sync`, {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // return response.data;
      
      await delay(500); // Simulate longer network delay for a sync operation
      
      // This would normally be an API call that pulls settings from a server
      // For now, we'll just return the cached settings or create new ones
      return this.getUserSettings(userId);
    } catch (error) {
      console.error('Error syncing user settings:', error);
      throw new Error('Failed to sync user settings');
    }
  }
};
