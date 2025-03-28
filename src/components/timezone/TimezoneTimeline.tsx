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
    <div className="bg-card p-6 rounded-card shadow-card">
      <h2 className="text-xl font-display font-semibold tracking-tight text-text-primary mb-5">Time Zone Comparison</h2>
      
      {/* Date display */}
      <div className="flex justify-between items-center mb-6 bg-background rounded-md p-3">
        <button className="p-2 text-text-secondary hover:text-primary hover:bg-primary/5 rounded-full transition-colors duration-150">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <div className="text-lg font-display font-medium text-text-primary">
          {date.toFormat('EEEE, MMMM d, yyyy')}
        </div>
        <button className="p-2 text-text-secondary hover:text-primary hover:bg-primary/5 rounded-full transition-colors duration-150">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      {/* Hour labels */}
      <div className="flex border-b border-border mb-4">
        <div className="w-32"></div>
        <div className="flex-1 flex">
          {hours.map((hour) => (
            <div key={hour} className="flex-1 text-center text-xs text-text-secondary font-medium">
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
          <div key={timezone.identifier} className="flex items-center mb-5 group">
            <div className="w-32 pr-4">
              <div className="font-medium text-text-primary truncate group-hover:text-primary transition-colors duration-150">{timezone.city}</div>
              <div className="text-xs text-text-secondary">{timezone.offset}</div>
            </div>
            <div className="flex-1 h-12 bg-background rounded-md relative overflow-hidden">
              {/* Night time shading - showing 8pm to 6am as night time */}
              <div 
                className="absolute h-full bg-night-hours/10" 
                style={{ left: '0%', width: '25%' }} // 0-6 hours (25%)
              ></div>
              <div 
                className="absolute h-full bg-night-hours/10" 
                style={{ left: '83.33%', width: '16.67%' }} // 20-24 hours (16.67%)
              ></div>
              
              {/* Working hours highlight */}
              <div
                className="absolute h-full rounded-md"
                style={{
                  left: `${(startHour / 24) * 100}%`,
                  width: `${((endHour - startHour) / 24) * 100}%`,
                  backgroundColor: timezone.color || '#DBEAFE',
                  opacity: 0.8
                }}
              ></div>
              
              {/* Current time indicator */}
              {date.toFormat('yyyy-MM-dd') === now.toFormat('yyyy-MM-dd') && (
                <div
                  className="absolute h-full w-px bg-current-time z-10"
                  style={{ left: `${(currentHourInZone / 24) * 100}%` }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-current-time -ml-1.25 mt-1"></div>
                </div>
              )}
              
              {/* Hour grid lines */}
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="absolute h-full w-px bg-border/50"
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
          <h3 className="text-lg font-medium mb-3 text-text-primary">Optimal Meeting Times</h3>
          
          {optimalMeetingTimes.length > 0 ? (
            <div className="bg-background p-5 rounded-card border border-border">
              <ul className="space-y-3">
                {optimalMeetingTimes.map((range, index) => (
                  <li key={index} className="flex items-center group">
                    <span className="mr-3 text-success bg-success/10 p-1.5 rounded-full group-hover:bg-success/20 transition-colors duration-150">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span className="font-medium text-text-primary">
                      {formatTime(range.start)} - {formatTime(range.end)}
                    </span>
                    <span className="ml-2 text-sm text-text-secondary bg-white px-2 py-0.5 rounded-full shadow-sm">
                      {Math.round((range.end - range.start) * 60)} minutes
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="bg-warning/5 border border-warning/20 p-5 rounded-card text-center">
              <p className="text-warning-600">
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
