import React from 'react';
import { DateTime } from 'luxon';

interface Timezone {
  name: string;
  city: string;
  country: string;
  offset: string;
  identifier: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  color?: string;
}

interface TimezoneTimelineProps {
  timezones: Timezone[];
  date: DateTime;
}

const TimezoneTimeline: React.FC<TimezoneTimelineProps> = ({ timezones, date }) => {
  // Generate hours array for the timeline
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  // Calculate the current hour for the indicator
  const now = DateTime.now();
  const currentHour = now.hour + now.minute / 60;
  
  // Parse working hours to numeric values for visualization
  const parseTimeToHours = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours + minutes / 60;
  };
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Time Zone Comparison</h2>
      
      {/* Date display */}
      <div className="flex justify-between items-center mb-6">
        <button className="p-2 text-gray-600 hover:text-gray-900">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <div className="text-lg font-medium">
          {date.toFormat('EEEE, MMMM d, yyyy')}
        </div>
        <button className="p-2 text-gray-600 hover:text-gray-900">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      {/* Hour labels */}
      <div className="flex border-b mb-2">
        <div className="w-32"></div>
        <div className="flex-1 flex">
          {hours.map((hour) => (
            <div key={hour} className="flex-1 text-center text-xs text-gray-500">
              {hour === 0 ? '12am' : hour === 12 ? '12pm' : hour > 12 ? `${hour - 12}pm` : `${hour}am`}
            </div>
          ))}
        </div>
      </div>
      
      {/* Timezone rows */}
      {timezones.map((timezone, index) => {
        const startHour = parseTimeToHours(timezone.workingHoursStart);
        const endHour = parseTimeToHours(timezone.workingHoursEnd);
        
        // Get the hour offset for this timezone based on the date
        const dateInZone = date.setZone(timezone.identifier);
        const nowInZone = now.setZone(timezone.identifier);
        const currentHourInZone = nowInZone.hour + nowInZone.minute / 60;
        
        return (
          <div key={timezone.identifier} className="flex items-center mb-4">
            <div className="w-32 pr-4">
              <div className="font-medium truncate">{timezone.city}</div>
              <div className="text-xs text-gray-500">{timezone.offset}</div>
            </div>
            <div className="flex-1 h-10 bg-gray-100 rounded relative">
              {/* Working hours highlight */}
              <div
                className="absolute h-full bg-working-hours rounded"
                style={{
                  left: `${(startHour / 24) * 100}%`,
                  width: `${((endHour - startHour) / 24) * 100}%`,
                  backgroundColor: timezone.color || '#DBEAFE'
                }}
              ></div>
              
              {/* Current time indicator */}
              {date.toFormat('yyyy-MM-dd') === now.toFormat('yyyy-MM-dd') && (
                <div
                  className="absolute h-full w-px bg-current-time z-10"
                  style={{ left: `${(currentHourInZone / 24) * 100}%` }}
                >
                  <div className="w-2 h-2 rounded-full bg-current-time -ml-1 mt-1"></div>
                </div>
              )}
              
              {/* Hour grid lines */}
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="absolute h-full w-px bg-gray-200"
                  style={{ left: `${(hour / 24) * 100}%` }}
                ></div>
              ))}
            </div>
          </div>
        );
      })}
      
      {/* Optimal meeting time section */}
      {timezones.length > 1 && (
        <div className="mt-8">
          <h3 className="text-lg font-medium mb-2">Optimal Meeting Times</h3>
          <div className="bg-gray-50 p-4 rounded border">
            <p className="text-center text-gray-500">
              Calculating optimal meeting times based on working hours...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimezoneTimeline;
