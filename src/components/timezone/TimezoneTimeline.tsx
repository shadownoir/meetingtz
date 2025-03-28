import React from 'react';
import { DateTime } from 'luxon';
import { TimezoneData } from '../../data/timezones';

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
  
  // Calculate optimal meeting times
  const calculateOptimalMeetingTimes = () => {
    if (timezones.length < 2) return [];
    
    // For each 30-minute slot in the day, check if it's within working hours for all timezones
    const slots = [];
    
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const slotTime = hour + minute / 60;
        const isInWorkingHours = timezones.every(tz => {
          // Get the current time in this timezone for the given slot
          const timeInTimezone = date.set({ hour, minute }).setZone(tz.identifier);
          
          // Extract hour and minute in timezone's local time
          const tzHour = timeInTimezone.hour;
          const tzMinute = timeInTimezone.minute;
          const tzTime = tzHour + tzMinute / 60;
          
          // Get working hours in this timezone
          const workStart = parseTimeToHours(tz.workingHoursStart);
          const workEnd = parseTimeToHours(tz.workingHoursEnd);
          
          // Check if this time is within working hours
          return tzTime >= workStart && tzTime < workEnd;
        });
        
        if (isInWorkingHours) {
          slots.push({ hour, minute });
        }
      }
    }
    
    // Group adjacent slots into time ranges
    const ranges = [];
    let currentRange = null;
    
    for (const slot of slots) {
      const slotTime = slot.hour + slot.minute / 60;
      
      if (!currentRange) {
        currentRange = { start: slotTime, end: slotTime + 0.5 };
      } else if (slotTime === currentRange.end) {
        // Extend the current range
        currentRange.end += 0.5;
      } else {
        // Start a new range
        ranges.push(currentRange);
        currentRange = { start: slotTime, end: slotTime + 0.5 };
      }
    }
    
    // Add the last range if it exists
    if (currentRange) {
      ranges.push(currentRange);
    }
    
    return ranges;
  };
  
  // Format time for display
  const formatTime = (time: number): string => {
    const hour = Math.floor(time);
    const minute = Math.round((time - hour) * 60);
    
    const period = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
    const formattedMinute = minute < 10 ? `0${minute}` : minute;
    
    return `${formattedHour}:${formattedMinute} ${period}`;
  };
  
  const optimalMeetingTimes = calculateOptimalMeetingTimes();
  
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
                className="absolute h-full rounded"
                style={{
                  left: `${(startHour / 24) * 100}%`,
                  width: `${((endHour - startHour) / 24) * 100}%`,
                  backgroundColor: timezone.color || '#DBEAFE'
                }}
              ></div>
              
              {/* Current time indicator */}
              {date.toFormat('yyyy-MM-dd') === now.toFormat('yyyy-MM-dd') && (
                <div
                  className="absolute h-full w-px bg-red-500 z-10"
                  style={{ left: `${(currentHourInZone / 24) * 100}%` }}
                >
                  <div className="w-2 h-2 rounded-full bg-red-500 -ml-1 mt-1"></div>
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
          
          {optimalMeetingTimes.length > 0 ? (
            <div className="bg-gray-50 p-4 rounded border">
              <ul className="space-y-2">
                {optimalMeetingTimes.map((range, index) => (
                  <li key={index} className="flex items-center">
                    <span className="mr-3 text-green-500">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span>
                      {formatTime(range.start)} - {formatTime(range.end)}
                    </span>
                    <span className="ml-2 text-sm text-gray-500">
                      ({Math.round((range.end - range.start) * 60)} minutes)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded text-center">
              <p className="text-yellow-700">
                No overlapping working hours found. Consider adjusting working hours or selecting different timezones.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TimezoneTimeline;
