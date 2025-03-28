import React from 'react';
import { DateTime } from 'luxon';
import { TimezoneData } from '../../data/timezones';
import { useSettings } from '../../context/SettingsContext';

interface TimelineTimezoneData extends TimezoneData {
  workingHoursStart: string;
  workingHoursEnd: string;
  color?: string;
}

interface TimezoneTimelineProps {
  timezones: TimelineTimezoneData[];
  date: DateTime;
}

const TimezoneTimeline: React.FC<TimezoneTimelineProps> = ({ timezones, date }) => {
  const { isDarkMode } = useSettings();
  
  return (
    <div className="bg-card dark:bg-card-dark p-6 rounded-card shadow-card border border-border/30 dark:border-border-dark">
      <h2 className="text-xl font-display font-semibold tracking-tight text-text-primary dark:text-text-primary-dark mb-5">Time Zone Comparison</h2>
      
      <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-border dark:border-border-dark rounded-md">
        <div className="text-center p-6">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-12 w-12 mx-auto text-text-secondary dark:text-text-secondary-dark mb-3" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1.5} 
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
            />
          </svg>
          <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark mb-2">
            Timezone Comparison Placeholder
          </h3>
          <p className="text-text-secondary dark:text-text-secondary-dark max-w-md">
            The timezone comparison visualization has been temporarily removed and will be reimplemented in the future.
          </p>
          <p className="text-sm text-text-tertiary dark:text-text-tertiary-dark mt-4">
            Selected date: {date.toFormat('EEEE, MMMM d, yyyy')}
          </p>
          <p className="text-sm text-text-tertiary dark:text-text-tertiary-dark mt-1">
            Timezones selected: {timezones.length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TimezoneTimeline;
