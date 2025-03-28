import React, { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import { TimezoneData } from '../../data/timezones';

interface TimezoneCardProps {
  timezone: TimezoneData & {
    workingHoursStart?: string;
    workingHoursEnd?: string;
    color?: string;
  };
  onRemove: (identifier: string) => void;
  onWorkingHoursChange: (identifier: string, start: string, end: string) => void;
  timeFormat?: '12h' | '24h';
}

const TimezoneCard: React.FC<TimezoneCardProps> = ({ 
  timezone, 
  onRemove, 
  onWorkingHoursChange,
  timeFormat = '24h'
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [workingHoursStart, setWorkingHoursStart] = useState(timezone.workingHoursStart || '09:00');
  const [workingHoursEnd, setWorkingHoursEnd] = useState(timezone.workingHoursEnd || '17:00');
  
  // Update current time every minute
  useEffect(() => {
    const updateTime = () => {
      const now = DateTime.now().setZone(timezone.identifier);
      // Format time based on user preference
      setCurrentTime(timeFormat === '12h' ? now.toFormat('h:mm a') : now.toFormat('HH:mm'));
      setCurrentDate(now.toFormat('EEEE, MMM d'));
    };
    
    // Update time immediately, then every minute
    updateTime();
    const interval = setInterval(updateTime, 60000);
    
    return () => clearInterval(interval);
  }, [timezone.identifier, timeFormat]);
  
  // Update local state when props change
  useEffect(() => {
    setWorkingHoursStart(timezone.workingHoursStart || '09:00');
    setWorkingHoursEnd(timezone.workingHoursEnd || '17:00');
  }, [timezone.workingHoursStart, timezone.workingHoursEnd]);

  // Validate time format (HH:MM)
  const isValidTimeFormat = (time: string): boolean => {
    return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
  };
  
  const handleWorkingHoursSubmit = () => {
    // Validate time formats before submitting
    if (!isValidTimeFormat(workingHoursStart) || !isValidTimeFormat(workingHoursEnd)) {
      // If invalid, reset to previous values
      setWorkingHoursStart(timezone.workingHoursStart || '09:00');
      setWorkingHoursEnd(timezone.workingHoursEnd || '17:00');
      setIsEditing(false);
      return;
    }
    
    // Ensure times are properly formatted with leading zeros if needed
    const formatTime = (time: string): string => {
      const [hours, minutes] = time.split(':').map(Number);
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    };
    
    const formattedStart = formatTime(workingHoursStart);
    const formattedEnd = formatTime(workingHoursEnd);
    
    // Only call parent handler if both times are valid
    onWorkingHoursChange(timezone.identifier, formattedStart, formattedEnd);
    setIsEditing(false);
  };
  
  // Get a color based on continent for consistent visual grouping
  const getRegionColor = (identifier: string) => {
    if (identifier.startsWith('America')) return 'border-blue-500 dark:border-blue-400';
    if (identifier.startsWith('Europe')) return 'border-emerald-500 dark:border-emerald-400';
    if (identifier.startsWith('Asia')) return 'border-amber-500 dark:border-amber-400';
    if (identifier.startsWith('Africa')) return 'border-red-500 dark:border-red-400';
    if (identifier.startsWith('Australia') || identifier.startsWith('Pacific')) return 'border-purple-500 dark:border-purple-400';
    return 'border-gray-500 dark:border-gray-400';
  };
  
  const regionColor = getRegionColor(timezone.identifier);
  
  return (
    <div className={`bg-card dark:bg-card-dark p-5 rounded-card shadow-card hover:shadow-card-hover transition-shadow duration-200 border-l-4 ${regionColor}`}>
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-display text-text-primary dark:text-text-primary-dark text-lg font-semibold tracking-tight">{timezone.city}, {timezone.country}</h3>
          <p className="text-text-secondary dark:text-text-secondary-dark text-sm mt-0.5">{timezone.name} ({timezone.offset})</p>
        </div>
        <button 
          onClick={() => onRemove(timezone.identifier)}
          className="text-text-secondary/70 dark:text-text-secondary-dark/70 hover:text-error dark:hover:text-error-dark transition-colors duration-150 rounded-full hover:bg-error/5 dark:hover:bg-error-dark/10 p-1"
          aria-label="Remove timezone"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      <div className="flex items-center justify-between mb-4 bg-background dark:bg-background-dark/50 rounded-md p-3 border border-border/20 dark:border-border-dark/20">
        <div className="font-mono text-3xl text-text-primary dark:text-text-primary-dark font-semibold">{currentTime}</div>
        <div className="text-sm text-text-secondary dark:text-text-secondary-dark bg-white dark:bg-background-dark px-2 py-1 rounded shadow-sm border border-border/20 dark:border-border-dark/20">
          {currentDate}
        </div>
      </div>
      
      {!isEditing ? (
        <div className="flex justify-between items-center mt-4">
          <div className="text-sm flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-secondary dark:text-primary-light" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            <span className="text-text-secondary dark:text-text-secondary-dark mr-1">Working hours:</span>
            <span className="font-medium text-text-primary dark:text-text-primary-dark">{workingHoursStart} - {workingHoursEnd}</span>
          </div>
          <button 
            onClick={() => setIsEditing(true)}
            className="text-primary dark:text-primary-light text-sm hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors duration-150 px-2 py-1 rounded"
          >
            Edit
          </button>
        </div>
      ) : (
        <div className="mt-3 p-3 bg-background dark:bg-background-dark/50 rounded-md border border-border/20 dark:border-border-dark/20">
          <div className="text-sm font-medium text-text-primary dark:text-text-primary-dark mb-2">Working Hours</div>
          <div className="flex space-x-2 mb-3">
            <div className="flex-1">
              <label htmlFor={`start-${timezone.identifier}`} className="block text-xs text-text-secondary dark:text-text-secondary-dark mb-1">Start time</label>
              <input 
                id={`start-${timezone.identifier}`}
                type="time" 
                className="w-full rounded border border-border dark:border-border-dark p-1.5 text-sm focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light bg-white dark:bg-background-dark text-text-primary dark:text-text-primary-dark" 
                value={workingHoursStart}
                onChange={(e) => {
                  // Only update if valid or empty
                  const newValue = e.target.value;
                  if (newValue === '' || isValidTimeFormat(newValue)) {
                    setWorkingHoursStart(newValue);
                  }
                }}
                required
              />
            </div>
            <div className="flex items-center text-text-secondary dark:text-text-secondary-dark">—</div>
            <div className="flex-1">
              <label htmlFor={`end-${timezone.identifier}`} className="block text-xs text-text-secondary dark:text-text-secondary-dark mb-1">End time</label>
              <input 
                id={`end-${timezone.identifier}`}
                type="time" 
                className="w-full rounded border border-border dark:border-border-dark p-1.5 text-sm focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light bg-white dark:bg-background-dark text-text-primary dark:text-text-primary-dark" 
                value={workingHoursEnd}
                onChange={(e) => {
                  // Only update if valid or empty
                  const newValue = e.target.value;
                  if (newValue === '' || isValidTimeFormat(newValue)) {
                    setWorkingHoursEnd(newValue);
                  }
                }}
                required
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button 
              onClick={() => setIsEditing(false)}
              className="text-sm px-3 py-1.5 text-text-secondary dark:text-text-secondary-dark hover:bg-border dark:hover:bg-border-dark/30 rounded transition-colors duration-150"
            >
              Cancel
            </button>
            <button 
              onClick={handleWorkingHoursSubmit}
              className="text-sm px-3 py-1.5 bg-primary dark:bg-primary-light text-white rounded hover:bg-primary/90 dark:hover:bg-primary-light/90 transition-colors duration-150"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimezoneCard;
