import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserSettings, UserSettingsUpdate, DEFAULT_SETTINGS } from '../types/settings';
import { settingsService } from '../services/settingsService';
import { useAuth } from './AuthContext';

interface SettingsContextType {
  settings: UserSettings | null;
  isLoading: boolean;
  updateSettings: (updates: UserSettingsUpdate) => Promise<void>;
  formatTime: (time: string | Date) => string;
  isWeekendDay: (day: number) => boolean;
  isDarkMode: () => boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const { user, token, isAuthenticated } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initial load of settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setIsLoading(true);
        
        if (isAuthenticated && user) {
          // Get settings from "server" for authenticated users
          const userSettings = await settingsService.getUserSettings(user.id);
          setSettings(userSettings);
          applyGlobalSettings(userSettings);
        } else {
          // Use localStorage for anonymous users
          const storedSettings = localStorage.getItem('anonymous_settings');
          
          if (storedSettings) {
            const parsedSettings = JSON.parse(storedSettings);
            setSettings(parsedSettings);
            applyGlobalSettings(parsedSettings);
          } else {
            // Create default settings for anonymous users
            const anonymousSettings = {
              id: 'anonymous',
              userId: 'anonymous',
              ...DEFAULT_SETTINGS,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            setSettings(anonymousSettings);
            localStorage.setItem('anonymous_settings', JSON.stringify(anonymousSettings));
            applyGlobalSettings(anonymousSettings);
          }
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [isAuthenticated, user]);

  // Sync settings when user logs in
  useEffect(() => {
    const syncSettings = async () => {
      if (isAuthenticated && user && token) {
        try {
          setIsLoading(true);
          // Sync with server
          const syncedSettings = await settingsService.syncUserSettings(user.id, token);
          setSettings(syncedSettings);
          applyGlobalSettings(syncedSettings);
        } catch (error) {
          console.error('Failed to sync settings:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    syncSettings();
  }, [isAuthenticated, user, token]);

  // Apply settings globally
  const applyGlobalSettings = (userSettings: UserSettings) => {
    // Apply theme
    if (userSettings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Apply other global settings
    // Note: Other settings like time format will be applied via React's reactive rendering
    // through the utility functions below (formatTime, isWeekendDay, etc.)
  };

  // Format time display based on user settings
  const formatTime = (time: string | Date): string => {
    if (!settings) return '';

    try {
      // Convert input to Date object
      const date = typeof time === 'string' ? new Date(time) : time;

      // Format based on user preference
      if (settings.timeFormat === '12h') {
        return date.toLocaleTimeString('en-US', { 
          hour: 'numeric',
          minute: '2-digit',
          hour12: true 
        });
      } else {
        return date.toLocaleTimeString('en-US', { 
          hour: '2-digit',
          minute: '2-digit',
          hour12: false 
        });
      }
    } catch (error) {
      console.error('Error formatting time:', error);
      return String(time);
    }
  };

  // Check if a day is a weekend day
  const isWeekendDay = (day: number): boolean => {
    if (!settings) return false;
    return settings.weekendDays.includes(day);
  };

  // Check if dark mode is active
  const isDarkMode = (): boolean => {
    if (!settings) return false;
    return settings.theme === 'dark';
  };

  // Update settings
  const updateSettings = async (updates: UserSettingsUpdate) => {
    try {
      let updatedSettings: UserSettings;
      
      if (isAuthenticated && user) {
        // Update authenticated user settings
        updatedSettings = await settingsService.updateUserSettings(user.id, updates);
        setSettings(updatedSettings);
      } else {
        // Update anonymous settings in localStorage
        updatedSettings = {
          ...(settings || {
            id: 'anonymous',
            userId: 'anonymous',
            ...DEFAULT_SETTINGS,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }),
          ...updates,
          updatedAt: new Date().toISOString()
        } as UserSettings;
        
        setSettings(updatedSettings);
        localStorage.setItem('anonymous_settings', JSON.stringify(updatedSettings));
      }
      
      // Apply the updated settings globally
      applyGlobalSettings(updatedSettings);
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const value = {
    settings,
    isLoading,
    updateSettings,
    formatTime,
    isWeekendDay,
    isDarkMode
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};
