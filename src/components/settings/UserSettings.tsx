import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userSettingsApi, UserSettings as UserSettingsType } from '../../services/api';

const defaultSettings: UserSettingsType = {
  theme: 'light',
  defaultWorkingHoursStart: '09:00',
  defaultWorkingHoursEnd: '17:00',
  showWeekends: true,
  timeFormat: '24h',
  notifications: true
};

const UserSettings: React.FC = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettingsType>(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true);
        const response = await userSettingsApi.getSettings();
        if (response.settings) {
          setSettings(response.settings);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching settings:', error);
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    try {
      await userSettingsApi.updateSettings(settings);
      setSaveMessage({
        text: 'Settings saved successfully',
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      setSaveMessage({
        text: 'Error saving settings',
        type: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Settings</h2>
        <p className="text-gray-500">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">User Settings</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {/* Theme Preference */}
          <div>
            <h3 className="text-lg font-medium mb-2">Display Preferences</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Theme
                </label>
                <select
                  name="theme"
                  value={settings.theme}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System Default</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Time Format
                </label>
                <select
                  name="timeFormat"
                  value={settings.timeFormat}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="12h">12-hour (AM/PM)</option>
                  <option value="24h">24-hour</option>
                </select>
              </div>
            </div>
          </div>
          
          {/* Default Working Hours */}
          <div>
            <h3 className="text-lg font-medium mb-2">Default Working Hours</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  name="defaultWorkingHoursStart"
                  value={settings.defaultWorkingHoursStart}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Time
                </label>
                <input
                  type="time"
                  name="defaultWorkingHoursEnd"
                  value={settings.defaultWorkingHoursEnd}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>
          
          {/* Display Options */}
          <div>
            <h3 className="text-lg font-medium mb-2">Display Options</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showWeekends"
                  name="showWeekends"
                  checked={settings.showWeekends}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600"
                />
                <label htmlFor="showWeekends" className="ml-2 text-sm text-gray-700">
                  Show weekend days in calendar
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="notifications"
                  name="notifications"
                  checked={settings.notifications}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600"
                />
                <label htmlFor="notifications" className="ml-2 text-sm text-gray-700">
                  Enable browser notifications
                </label>
              </div>
            </div>
          </div>
        </div>
        
        {saveMessage && (
          <div className={`mt-6 p-3 rounded ${
            saveMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {saveMessage.text}
          </div>
        )}
        
        <div className="mt-6 flex items-center justify-end">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserSettings;
