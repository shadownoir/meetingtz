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
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="bg-card dark:bg-card-dark p-8 rounded-lg shadow-md border border-border/30 dark:border-border-dark/30">
          <div className="animate-pulse flex flex-col space-y-4">
            <div className="h-8 bg-border/50 dark:bg-border-dark/50 rounded w-1/4"></div>
            <div className="h-4 bg-border/50 dark:bg-border-dark/50 rounded w-full"></div>
            <div className="h-4 bg-border/50 dark:bg-border-dark/50 rounded w-5/6"></div>
            <div className="h-24 bg-border/50 dark:bg-border-dark/50 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      {/* Page header with background */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-12 rounded-lg mb-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-accent opacity-10 rounded-full"></div>
        
        {/* Header content */}
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">User Settings</h1>
          <p className="text-white/90 max-w-3xl">Customize your experience with Meeting Timezone Visualizer</p>
        </div>
      </div>
      
      {/* Success message */}
      {successMessage && (
        <div className="fixed bottom-4 right-4 bg-success dark:bg-success-dark text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2 animate-fade-in-up">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>{successMessage}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left column - Appearance settings */}
          <div className="lg:col-span-2">
            <div className="bg-card dark:bg-card-dark p-8 rounded-lg shadow-md border border-border/30 dark:border-border-dark/30 h-full">
              <div className="flex items-center mb-8">
                <div className="bg-primary/10 dark:bg-primary-light/10 p-3 rounded-lg mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                  </svg>
                </div>
                <h2 className="text-xl font-display font-semibold text-text-primary dark:text-text-primary-dark">
                  Appearance
                </h2>
              </div>

              {/* Theme Toggle */}
              <div className="mb-10">
                <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-4">
                  Theme
                </label>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`px-6 py-3 rounded-lg flex items-center justify-center border transition-all ${
                      theme === 'light'
                        ? 'bg-primary text-white border-primary shadow-md'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border/50 dark:border-border-dark/50 hover:border-primary/50 dark:hover:border-primary-light/50'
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
                    className={`px-6 py-3 rounded-lg flex items-center justify-center border transition-all ${
                      theme === 'dark'
                        ? 'bg-primary text-white border-primary shadow-md'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border/50 dark:border-border-dark/50 hover:border-primary/50 dark:hover:border-primary-light/50'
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
              <div className="mb-10">
                <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-4">
                  Time Format
                </label>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                  <button
                    type="button"
                    onClick={() => setTimeFormat('12h')}
                    className={`px-6 py-3 rounded-lg min-w-[140px] flex items-center justify-center border transition-all ${
                      timeFormat === '12h'
                        ? 'bg-primary text-white border-primary shadow-md'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border/50 dark:border-border-dark/50 hover:border-primary/50 dark:hover:border-primary-light/50'
                    }`}
                  >
                    <span className="font-medium">12-hour</span>
                    <span className="text-sm ml-2 opacity-75">(AM/PM)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeFormat('24h')}
                    className={`px-6 py-3 rounded-lg min-w-[140px] flex items-center justify-center border transition-all ${
                      timeFormat === '24h'
                        ? 'bg-primary text-white border-primary shadow-md'
                        : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border/50 dark:border-border-dark/50 hover:border-primary/50 dark:hover:border-primary-light/50'
                    }`}
                  >
                    <span className="font-medium">24-hour</span>
                  </button>
                </div>
              </div>

              {/* Notifications toggle */}
              <div className="mt-10">
                <label className="flex items-center space-x-3 cursor-not-allowed opacity-70">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={browserNotifications}
                      disabled
                      onChange={() => {}}
                    />
                    <div className={`w-10 h-5 rounded-full transition bg-border dark:bg-border-dark`}></div>
                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform transform`}></div>
                  </div>
                  <span className="text-text-primary dark:text-text-primary-dark font-medium">Enable browser notifications</span>
                  <span className="text-[10px] inline-flex items-center justify-center px-1.5 py-0.5 bg-orange-500 text-white rounded-full whitespace-nowrap ml-1">Coming Soon</span>
                </label>
                <p className="mt-1 ml-13 text-text-secondary dark:text-text-secondary-dark text-sm">
                  Get notified when important events occur (feature in development)
                </p>
              </div>
            </div>
          </div>

          {/* Right column - Time & Schedule settings */}
          <div className="lg:col-span-3">
            <div className="bg-card dark:bg-card-dark p-8 rounded-lg shadow-md border border-border/30 dark:border-border-dark/30 h-full">
              {/* Default Working Hours */}
              <div className="mb-12">
                <div className="flex items-center mb-8">
                  <div className="bg-primary/10 dark:bg-primary-light/10 p-3 rounded-lg mr-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-display font-semibold text-text-primary dark:text-text-primary-dark">
                    Working Hours
                  </h2>
                </div>
                
                <p className="text-text-secondary dark:text-text-secondary-dark mb-6">
                  Set your default working hours. These will be used as the default when adding new timezones.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-2">
                      Start Time
                    </label>
                    <div className="relative">
                      <input
                        type="time"
                        value={defaultStartTime}
                        onChange={(e) => setDefaultStartTime(e.target.value)}
                        className="w-full px-4 py-2 border border-border dark:border-border-dark rounded-lg bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-light focus:border-transparent [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-inner-spin-button]:appearance-none pr-20"
                      />
                      <div className="absolute right-3 top-2.5 text-text-secondary dark:text-text-secondary-dark">
                        {formatTime(defaultStartTime)}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-text-primary dark:text-text-primary-dark font-medium mb-2">
                      End Time
                    </label>
                    <div className="relative">
                      <input
                        type="time"
                        value={defaultEndTime}
                        onChange={(e) => setDefaultEndTime(e.target.value)}
                        className="w-full px-4 py-2 border border-border dark:border-border-dark rounded-lg bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-light focus:border-transparent [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-inner-spin-button]:appearance-none pr-20"
                      />
                      <div className="absolute right-3 top-2.5 text-text-secondary dark:text-text-secondary-dark">
                        {formatTime(defaultEndTime)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Weekend Days Section */}
              <div>
                <div className="flex items-center mb-8">
                  <div className="bg-primary/10 dark:bg-primary-light/10 p-3 rounded-lg mr-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-display font-semibold text-text-primary dark:text-text-primary-dark">
                    Weekend Days
                  </h2>
                </div>
                
                <p className="text-text-secondary dark:text-text-secondary-dark mb-6">
                  Select your weekend days. These will be highlighted in the timezone visualizer.
                </p>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleWeekendDay(day.value)}
                      className={`px-4 py-3 rounded-lg flex items-center justify-center border transition-all ${
                        weekendDays.includes(day.value)
                          ? 'bg-primary/10 dark:bg-primary-light/10 text-primary dark:text-primary-light border-primary/30 dark:border-primary-light/30'
                          : 'bg-card dark:bg-card-dark text-text-primary dark:text-text-primary-dark border-border/50 dark:border-border-dark/50 hover:border-primary/30 dark:hover:border-primary-light/30'
                      }`}
                    >
                      {weekendDays.includes(day.value) && (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Save Button Footer */}
        <div className="sticky bottom-0 z-10 bg-background/80 dark:bg-background-dark/80 backdrop-blur-sm mt-8 -mx-4 px-4 py-4 flex justify-end border-t border-border/30 dark:border-border-dark/30">
          <button
            type="submit"
            disabled={isFormSubmitting}
            className={`px-6 py-2.5 rounded-lg bg-primary dark:bg-primary-light text-white font-medium shadow-sm hover:bg-primary/90 dark:hover:bg-primary-light/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 dark:focus:ring-primary-light/50 ${
              isFormSubmitting ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {isFormSubmitting ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </span>
            ) : (
              'Save Settings'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
