import React, { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { UserSettingsUpdate } from '../types/settings';
import { DateTime } from 'luxon';

const SettingsPage: React.FC = () => {
  const { settings, isLoading, updateSettings } = useSettings();
  
  // Form state
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [timeFormat, setTimeFormat] = useState<'12h' | '24h'>('12h');
  const [defaultStartTime, setDefaultStartTime] = useState('09:00');
  const [defaultEndTime, setDefaultEndTime] = useState('17:00');
  const [weekendDays, setWeekendDays] = useState<number[]>([0, 6]);
  const [browserNotifications, setBrowserNotifications] = useState(true);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Initialize form with current settings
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
  
  // Format time display based on selected format
  const formatTime = (time24h: string): string => {
    if (timeFormat === '12h') {
      const [hours, minutes] = time24h.split(':').map(n => parseInt(n, 10));
      const dt = DateTime.local().set({ hour: hours, minute: minutes });
      return dt.toFormat('h:mm a');
    }
    return time24h;
  };
  
  // Toggle a day in weekend days array
  const toggleWeekendDay = (day: number) => {
    if (weekendDays.includes(day)) {
      setWeekendDays(weekendDays.filter(d => d !== day));
    } else {
      setWeekendDays([...weekendDays, day].sort());
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsFormSubmitting(true);
      
      const updates: UserSettingsUpdate = {
        theme,
        timeFormat,
        defaultStartTime,
        defaultEndTime,
        weekendDays,
        browserNotifications
      };
      
      await updateSettings(updates);
      
      setSuccessMessage('Settings saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsFormSubmitting(false);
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
  
  // Scroll to top on mount
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border dark:border-border-dark">
          <div className="animate-pulse flex flex-col space-y-4">
            <div className="h-8 bg-border dark:bg-border-dark rounded w-1/4"></div>
            <div className="h-4 bg-border dark:bg-border-dark rounded w-full"></div>
            <div className="h-4 bg-border dark:bg-border-dark rounded w-5/6"></div>
            <div className="h-24 bg-border dark:bg-border-dark rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {/* Page header with background */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-12 rounded-card mb-12 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-accent opacity-10 rounded-full"></div>
        
        {/* Header content */}
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">User Settings</h1>
          <p className="text-white/90 max-w-3xl">Customize your experience with Meeting Timezone Visualizer</p>
        </div>
      </div>
      
      {/* Form */}
      <div className="bg-card dark:bg-card-dark p-8 rounded-card shadow-card border border-border dark:border-border-dark">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Theme Section */}
          <div>
            <h2 className="text-xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">
              Appearance
            </h2>
            <div className="space-y-6">
              {/* Theme Toggle */}
              <div>
                <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-2">
                  Theme
                </label>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`px-4 py-3 rounded-md flex items-center justify-center w-40 border ${
                      theme === 'light'
                        ? 'bg-primary text-white border-primary'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border dark:border-border-dark'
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
                    className={`px-4 py-3 rounded-md flex items-center justify-center w-40 border ${
                      theme === 'dark'
                        ? 'bg-primary text-white border-primary'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border dark:border-border-dark'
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
                    className={`px-4 py-3 rounded-md flex items-center justify-center w-40 border ${
                      timeFormat === '12h'
                        ? 'bg-primary text-white border-primary'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border dark:border-border-dark'
                    }`}
                  >
                    12-hour (AM/PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeFormat('24h')}
                    className={`px-4 py-3 rounded-md flex items-center justify-center w-40 border ${
                      timeFormat === '24h'
                        ? 'bg-primary text-white border-primary'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border dark:border-border-dark'
                    }`}
                  >
                    24-hour
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Working Hours Section */}
          <div className="pt-6 border-t border-border dark:border-border-dark">
            <h2 className="text-xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">
              Working Hours
            </h2>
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
                    className="w-full px-4 py-3 rounded-md border border-border dark:border-border-dark bg-background dark:bg-card-dark text-text-primary dark:text-text-primary-dark [color-scheme:light_dark] appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:bottom-0 [&::-webkit-calendar-picker-indicator]:w-8"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary dark:text-text-secondary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="10" cy="10" r="7.5" />
                      <path d="M10 5.5V10L12.5 12.5" />
                    </svg>
                  </div>
                  <div className="text-text-secondary dark:text-text-secondary-dark mt-2">
                    Current value: {formatTime(defaultStartTime)}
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
                    className="w-full px-4 py-3 rounded-md border border-border dark:border-border-dark bg-background dark:bg-card-dark text-text-primary dark:text-text-primary-dark [color-scheme:light_dark] appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:bottom-0 [&::-webkit-calendar-picker-indicator]:w-8"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary dark:text-text-secondary-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="10" cy="10" r="7.5" />
                      <path d="M10 5.5V10L12.5 12.5" />
                    </svg>
                  </div>
                  <div className="text-text-secondary dark:text-text-secondary-dark mt-2">
                    Current value: {formatTime(defaultEndTime)}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Weekend Days Section */}
          <div className="pt-6 border-t border-border dark:border-border-dark">
            <h2 className="text-xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">
              Weekend Days
            </h2>
            <div>
              <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-4">
                Select days to mark as weekend
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {daysOfWeek.map((day) => (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleWeekendDay(day.value)}
                    className={`px-4 py-3 rounded-md border ${
                      weekendDays.includes(day.value)
                        ? 'bg-primary text-white border-primary'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border dark:border-border-dark'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Notifications Section */}
          <div className="pt-6 border-t border-border dark:border-border-dark">
            <h2 className="text-xl font-display font-semibold mb-6 text-text-primary dark:text-text-primary-dark">
              Notifications
            </h2>
            <div>
              <label className="flex items-center space-x-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={browserNotifications}
                    onChange={(e) => setBrowserNotifications(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`block w-14 h-8 rounded-full ${browserNotifications ? 'bg-primary' : 'bg-border dark:bg-border-dark'} transition-colors duration-200`}></div>
                  <div className={`absolute left-1 top-1 w-6 h-6 rounded-full bg-white transition-transform duration-200 transform ${browserNotifications ? 'translate-x-6' : ''}`}></div>
                </div>
                <span className="text-text-primary dark:text-text-primary-dark font-medium">Enable browser notifications</span>
              </label>
              <p className="text-text-secondary dark:text-text-secondary-dark mt-2 ml-16">
                Receive notifications for meeting reminders and important alerts.
              </p>
            </div>
          </div>
          
          {/* Submit Button */}
          <div className="pt-6 border-t border-border dark:border-border-dark">
            <div className="flex items-center justify-between">
              <button
                type="submit"
                disabled={isFormSubmitting}
                className="px-8 py-3 bg-primary text-white font-semibold rounded-card hover:bg-primary-light transition-colors duration-200 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isFormSubmitting ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </div>
                ) : (
                  'Save Settings'
                )}
              </button>
              
              {successMessage && (
                <div className="text-success dark:text-success-dark flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {successMessage}
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
      
      {/* Additional Settings Info */}
      <div className="mt-8 bg-background dark:bg-background-dark p-6 rounded-card border border-border dark:border-border-dark text-text-secondary dark:text-text-secondary-dark">
        <h3 className="text-text-primary dark:text-text-primary-dark font-semibold mb-2">About Settings</h3>
        <p className="mb-4">
          Your settings are automatically synced across all your devices. When you're logged in, your preferences will follow you everywhere you use Meeting Timezone Visualizer.
        </p>
        <p>
          These settings help personalize your experience and optimize the application for your workflow. You can change them at any time.
        </p>
      </div>
    </div>
  );
};

export default SettingsPage;
