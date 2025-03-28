import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { UserSettingsUpdate } from '../../types/settings';

const UserSettings: React.FC = () => {
  const { user } = useAuth();
  const { settings, updateSettings, isLoading: settingsLoading } = useSettings();
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  
  // Initialize local form state based on global settings
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [timeFormat, setTimeFormat] = useState<'12h' | '24h'>('12h');
  const [defaultStartTime, setDefaultStartTime] = useState('09:00');
  const [defaultEndTime, setDefaultEndTime] = useState('17:00');
  const [weekendDays, setWeekendDays] = useState<number[]>([0, 6]);
  const [browserNotifications, setBrowserNotifications] = useState(true);

  // Update local state when settings change
  useEffect(() => {
    if (settings) {
      setTheme(settings.theme);
      setTimeFormat(settings.timeFormat);
      setDefaultStartTime(settings.defaultStartTime);
      setDefaultEndTime(settings.defaultEndTime);
      setWeekendDays(settings.weekendDays);
      setBrowserNotifications(settings.browserNotifications);
    }
  }, [settings]);

  // Request notification permission if enabled
  useEffect(() => {
    if (browserNotifications && "Notification" in window) {
      Notification.requestPermission();
    }
  }, [browserNotifications]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const updates: UserSettingsUpdate = {
        theme,
        timeFormat,
        defaultStartTime,
        defaultEndTime,
        weekendDays,
        browserNotifications
      };
      
      await updateSettings(updates);
      
      setSaveMessage({
        text: 'Settings saved successfully',
        type: 'success'
      });
      
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error updating settings:', error);
      setSaveMessage({
        text: 'Failed to save settings',
        type: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle a day in weekend days array
  const toggleWeekendDay = (day: number) => {
    if (weekendDays.includes(day)) {
      setWeekendDays(weekendDays.filter(d => d !== day));
    } else {
      setWeekendDays([...weekendDays, day].sort());
    }
  };

  // Display days of week
  const daysOfWeek = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' }
  ];

  if (settingsLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-border dark:bg-border-dark rounded w-1/4 mb-4"></div>
        <div className="h-24 bg-border dark:bg-border-dark rounded w-full mb-4"></div>
        <div className="h-12 bg-border dark:bg-border-dark rounded w-1/3"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-card dark:bg-card-dark p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold text-text-primary dark:text-text-primary-dark mb-6">User Preferences</h2>
      
      {/* Appearance */}
      <div className="space-y-6">
        <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Appearance</h3>
        
        {/* Theme Selection */}
        <div>
          <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-2">
            Theme
          </label>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`px-4 py-2 rounded-md flex items-center justify-center ${
                theme === 'light'
                  ? 'bg-primary text-white'
                  : 'bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark border border-border dark:border-border-dark'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`px-4 py-2 rounded-md flex items-center justify-center ${
                theme === 'dark'
                  ? 'bg-primary text-white'
                  : 'bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark border border-border dark:border-border-dark'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              Dark
            </button>
          </div>
        </div>
        
        {/* Time Format */}
        <div>
          <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-2">
            Time Format
          </label>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setTimeFormat('12h')}
              className={`px-4 py-2 rounded-md ${
                timeFormat === '12h'
                  ? 'bg-primary text-white'
                  : 'bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark border border-border dark:border-border-dark'
              }`}
            >
              12-hour (AM/PM)
            </button>
            <button
              type="button"
              onClick={() => setTimeFormat('24h')}
              className={`px-4 py-2 rounded-md ${
                timeFormat === '24h'
                  ? 'bg-primary text-white'
                  : 'bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark border border-border dark:border-border-dark'
              }`}
            >
              24-hour
            </button>
          </div>
        </div>
      </div>
      
      {/* Working Hours */}
      <div className="space-y-6 pt-6 border-t border-border dark:border-border-dark">
        <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Working Hours</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Default Start Time */}
          <div>
            <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-2">
              Default Start Time
            </label>
            <div className="relative">
              <input
                type="time"
                value={defaultStartTime}
                onChange={(e) => setDefaultStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-border dark:border-border-dark bg-background dark:bg-card-dark text-text-primary dark:text-text-primary-dark [color-scheme:light_dark] appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:bottom-0 [&::-webkit-calendar-picker-indicator]:w-8"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary dark:text-text-secondary-dark">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="10" cy="10" r="7.5" />
                  <path d="M10 5.5V10L12.5 12.5" />
                </svg>
              </div>
            </div>
          </div>
          
          {/* Default End Time */}
          <div>
            <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-2">
              Default End Time
            </label>
            <div className="relative">
              <input
                type="time"
                value={defaultEndTime}
                onChange={(e) => setDefaultEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-border dark:border-border-dark bg-background dark:bg-card-dark text-text-primary dark:text-text-primary-dark [color-scheme:light_dark] appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:bottom-0 [&::-webkit-calendar-picker-indicator]:w-8"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary dark:text-text-secondary-dark">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="10" cy="10" r="7.5" />
                  <path d="M10 5.5V10L12.5 12.5" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Weekend Days */}
      <div className="space-y-6 pt-6 border-t border-border dark:border-border-dark">
        <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Weekend Days</h3>
        
        <div>
          <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-3">
            Select days to mark as weekend
          </label>
          <div className="flex flex-wrap gap-3">
            {daysOfWeek.map((day) => (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleWeekendDay(day.value)}
                className={`px-3 py-1.5 rounded-md text-sm ${
                  weekendDays.includes(day.value)
                    ? 'bg-primary text-white'
                    : 'bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark border border-border dark:border-border-dark'
                }`}
              >
                {day.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Notifications */}
      <div className="space-y-6 pt-6 border-t border-border dark:border-border-dark">
        <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Notifications</h3>
        
        <div className="flex items-center">
          <label className="flex items-center cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                checked={browserNotifications}
                onChange={(e) => setBrowserNotifications(e.target.checked)}
                className="sr-only"
              />
              <div className={`w-10 h-6 bg-border dark:bg-border-dark rounded-full shadow-inner ${browserNotifications ? 'bg-primary' : ''}`}>
                <div className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform transform ${browserNotifications ? 'translate-x-4' : ''}`}></div>
              </div>
            </div>
            <span className="ml-3 text-text-primary dark:text-text-primary-dark">Enable browser notifications</span>
          </label>
        </div>
      </div>
      
      {/* Form Submission */}
      <div className="pt-6 border-t border-border dark:border-border-dark flex items-center justify-between">
        <button
          type="submit"
          disabled={isSaving}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-light transition-colors duration-200 disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save Settings'}
        </button>
        
        {saveMessage && (
          <p className={`text-sm ${saveMessage.type === 'success' ? 'text-success dark:text-success-dark' : 'text-error dark:text-error-dark'}`}>
            {saveMessage.text}
          </p>
        )}
      </div>
    </form>
  );
};

export default UserSettings;
