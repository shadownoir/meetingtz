import React, { useState } from 'react';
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
  const { settings, isDarkMode } = useSettings();
  
  // State to track the perspective timezone (null means default view)
  const [perspectiveTimezone, setPerspectiveTimezone] = useState<TimelineTimezoneData | null>(null);
  
  // Get weekend days from user settings
  const weekendDays = settings?.weekendDays || [0, 6]; // Default to Sunday and Saturday if not set
  
  // Generate hours array for the timeline - will be the same hours but displayed differently
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  // Calculate the current hour for the indicator
  const now = DateTime.now();
  const currentHour = now.hour + now.minute / 60;
  
  // Parse working hours to numeric values for visualization
  const parseTimeToHours = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours + minutes / 60;
  };
  
  // Check if a day is a weekend based on user settings
  const isWeekendDay = (dateTime: DateTime): boolean => {
    return weekendDays.includes(dateTime.weekday % 7); // Convert to 0-6 format where 0 is Sunday
  };
  
  // Calculate optimal meeting times
  const calculateOptimalMeetingTimes = () => {
    if (timezones.length < 2) return [];
    
    // For each 30-minute slot in the day, check if it's within working hours for all timezones
    const slots = [];
    
    // This flag can be set to true for debugging
    const DEBUG = false;
    
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const slotTime = hour + minute / 60;
        const referenceTime = date.set({ hour, minute });
        
        if (DEBUG) console.log(`\nChecking slot ${hour}:${minute < 10 ? '0' + minute : minute} (${formatTime(slotTime)})`);
        
        // For each slot, check all timezones to see if it's within working hours
        const timezoneChecks = timezones.map(tz => {
          // Convert the reference time to this timezone
          const timeInTimezone = referenceTime.setZone(tz.identifier);
          
          // Extract hour and minute in timezone's local time
          const tzHour = timeInTimezone.hour;
          const tzMinute = timeInTimezone.minute;
          const tzTime = tzHour + tzMinute / 60;
          
          // Get working hours in this timezone
          const workStart = parseTimeToHours(tz.workingHoursStart);
          const workEnd = parseTimeToHours(tz.workingHoursEnd);
          
          // Check if this time is within working hours
          const isWorkingHour = tzTime >= workStart && tzTime < workEnd;
          
          if (DEBUG) {
            console.log(`  ${tz.city}: ${timeInTimezone.toFormat('HH:mm')} - Working hours: ${tz.workingHoursStart}-${tz.workingHoursEnd} - Is working: ${isWorkingHour}`);
          }
          
          return {
            timezone: tz.city,
            localTime: `${tzHour}:${tzMinute < 10 ? '0' + tzMinute : tzMinute}`,
            isWorkingHour
          };
        });
        
        // Only consider slots where ALL timezones are in working hours
        const isInWorkingHours = timezoneChecks.every(check => check.isWorkingHour);
        
        if (isInWorkingHours) {
          slots.push({ hour, minute });
          if (DEBUG) console.log(`  ✓ OPTIMAL TIME SLOT`);
        } else if (DEBUG) {
          console.log(`  ✗ Not an optimal time slot`);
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
    
    if (DEBUG && ranges.length > 0) {
      console.log("\nOptimal Meeting Time Ranges:");
      ranges.forEach((range, i) => {
        console.log(`${i+1}. ${formatTime(range.start)} - ${formatTime(range.end)} (${Math.round((range.end - range.start) * 60)} minutes)`);
      });
    } else if (DEBUG) {
      console.log("\nNo optimal meeting times found.");
    }
    
    return ranges;
  };
  
  // Format time for display, with option for perspective timezone adjustment
  const formatTime = (time: number, adjustForPerspective: boolean = false): string => {
    let adjustedTime = time;
    
    // Adjust time based on perspective timezone if requested
    if (adjustForPerspective && perspectiveTimezone) {
      // Calculate the offset between UTC and the perspective timezone
      const perspectiveDate = date.setZone(perspectiveTimezone.identifier);
      const utcDate = date.setZone('UTC');
      const hourOffset = perspectiveDate.offset / 60; // Convert minutes to hours
      
      // Apply the offset to adjust the time
      adjustedTime = (time - hourOffset) % 24;
      if (adjustedTime < 0) adjustedTime += 24;
    }
    
    const hour = Math.floor(adjustedTime);
    const minute = Math.round((adjustedTime - hour) * 60);
    
    const period = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
    const formattedMinute = minute < 10 ? `0${minute}` : minute;
    
    return `${formattedHour}:${formattedMinute} ${period}`;
  };
  
  const optimalMeetingTimes = calculateOptimalMeetingTimes();
  
  return (
    <div className="bg-card dark:bg-card-dark p-6 rounded-card shadow-card border border-border/30 dark:border-border-dark">
      <h2 className="text-xl font-display font-semibold tracking-tight text-text-primary dark:text-text-primary-dark mb-5">Time Zone Comparison</h2>
      
      {/* Date display */}
      <div className="flex justify-between items-center mb-6 bg-background dark:bg-background-dark/50 rounded-md p-3 border border-border/20 dark:border-border-dark/20">
        <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light hover:bg-primary/5 dark:hover:bg-primary/10 rounded-full transition-colors duration-150">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <div className="text-lg font-display font-medium text-text-primary dark:text-text-primary-dark">
          {date.toFormat('EEEE, MMMM d, yyyy')}
        </div>
        <button className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light hover:bg-primary/5 dark:hover:bg-primary/10 rounded-full transition-colors duration-150">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      {/* Hour labels - adjusted for perspective timezone if needed */}
      <div className="flex border-b border-border dark:border-border-dark mb-4">
        <div className="w-32 flex items-center">
          {/* Reset perspective button */}
          {perspectiveTimezone && (
            <button 
              onClick={() => setPerspectiveTimezone(null)}
              className="text-xs py-1 px-2 text-primary dark:text-primary-light bg-primary/10 dark:bg-primary-light/10 rounded-md flex items-center hover:bg-primary/20 dark:hover:bg-primary-light/20 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              Reset View
            </button>
          )}
        </div>
        <div className="flex-1 flex">
          {hours.map((hour) => {
            // If we have a perspective timezone, adjust the hour labels
            let displayHour = hour;
            let period = hour >= 12 ? 'pm' : 'am';
            
            if (perspectiveTimezone) {
              // Calculate the offset hours between the perspective timezone and UTC
              const perspectiveDate = date.setZone(perspectiveTimezone.identifier);
              const utcDate = date.setZone('UTC');
              const hourOffset = perspectiveDate.offset / 60; // Luxon gives offset in minutes
              
              // Adjust the display hour based on the perspective timezone
              // This converts the absolute hour to the perspective timezone's hour
              displayHour = (hour - hourOffset) % 24;
              if (displayHour < 0) displayHour += 24;
              
              period = displayHour >= 12 ? 'pm' : 'am';
              displayHour = displayHour % 12 || 12; // Convert to 12-hour format
            } else {
              // Default 12-hour format for display
              displayHour = hour === 0 ? 12 : (hour > 12 ? hour - 12 : hour);
            }
            
            return (
              <div key={hour} className="flex-1 text-center text-xs text-text-secondary dark:text-text-secondary-dark font-medium">
                {`${displayHour}${period}`}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Optimal Meeting Time Indicator (appears above all timezone rows) */}
      {timezones.length > 1 && optimalMeetingTimes.length > 0 && (
        <div className="flex items-center mb-2">
          <div className="w-32 pr-4">
            <div className="font-medium text-primary dark:text-primary-light flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              Optimal Times
            </div>
          </div>
          <div className="flex-1 h-6 bg-background dark:bg-background-dark/50 rounded-md relative overflow-hidden border border-border/20 dark:border-border-dark/20">
            {/* Render optimal meeting time ranges */}
            {optimalMeetingTimes.map((range, index) => (
              <div
                key={index}
                className="absolute h-full rounded-md border-2 border-primary dark:border-primary-light"
                style={{
                  left: `${(range.start / 24) * 100}%`,
                  width: `${((range.end - range.start) / 24) * 100}%`,
                  backgroundColor: isDarkMode ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.5)',
                  boxShadow: isDarkMode ? '0 0 8px rgba(59, 130, 246, 0.3)' : '0 0 8px rgba(59, 130, 246, 0.6)'
                }}
              >
                {/* Only show time label if slot is wide enough */}
                {(range.end - range.start) >= 1.5 && (
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-text-primary dark:text-text-primary-dark">
                    {formatTime(range.start)} - {formatTime(range.end)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Timezone rows */}
      {timezones.map((timezone, index) => {
        const startHour = parseTimeToHours(timezone.workingHoursStart);
        const endHour = parseTimeToHours(timezone.workingHoursEnd);
        
        // Get the hour offset for this timezone based on the date
        const dateInZone = date.setZone(timezone.identifier);
        const nowInZone = now.setZone(timezone.identifier);
        const currentHourInZone = nowInZone.hour + nowInZone.minute / 60;
        
        // If we have a perspective timezone, calculate the UTC offset difference
        let offsetHours = 0;
        if (perspectiveTimezone) {
          const perspectiveDate = date.setZone(perspectiveTimezone.identifier);
          const thisTimezoneDate = date.setZone(timezone.identifier);
          offsetHours = (thisTimezoneDate.offset - perspectiveDate.offset) / 60; // Convert minutes to hours
        }
        
        return (
          <div key={timezone.identifier} className="flex items-center mb-5 group">
            <div className="w-32 pr-4 flex justify-between items-center">
              <div>
                <div className="font-medium text-text-primary dark:text-text-primary-dark truncate group-hover:text-primary dark:group-hover:text-primary-light transition-colors duration-150 flex items-center">
                  <span className="truncate">{timezone.city}</span>
                  {perspectiveTimezone?.identifier === timezone.identifier && (
                    <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-primary dark:bg-primary-light text-white dark:text-background-dark">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                  )}
                </div>
                <div className="text-xs text-text-secondary dark:text-text-secondary-dark">{timezone.offset}</div>
              </div>
              
              {/* View from this timezone perspective button - only show for non-selected timezones */}
              {perspectiveTimezone?.identifier !== timezone.identifier && (
                <button
                  onClick={() => setPerspectiveTimezone(timezone)}
                  className="p-1.5 rounded-full hover:bg-primary/10 dark:hover:bg-primary-light/10 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light transition-colors"
                  title={`View timeline from ${timezone.city}'s perspective`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>
            <div className="flex-1 h-12 bg-background dark:bg-background-dark/50 rounded-md relative overflow-hidden border border-border/20 dark:border-border-dark/20">
              {/* Night time shading - showing 8pm to 6am as night time */}
              <div 
                className="absolute h-full bg-night-hours/10 dark:bg-night-hours/30" 
                style={{ 
                  left: perspectiveTimezone ? `${((0 - offsetHours + 24) % 24) * (100/24)}%` : '0%', 
                  width: '25%' 
                }} // 0-6 hours (25%)
              ></div>
              <div 
                className="absolute h-full bg-night-hours/10 dark:bg-night-hours/30" 
                style={{ 
                  left: perspectiveTimezone ? `${((20 - offsetHours + 24) % 24) * (100/24)}%` : '83.33%', 
                  width: '16.67%' 
                }} // 20-24 hours (16.67%)
              ></div>
              
              {/* Weekend day shading */}
              {isWeekendDay(dateInZone) && (
                <div 
                  className="absolute h-full bg-weekend-hours/10 dark:bg-weekend-hours/30" 
                  style={{ left: '0%', width: '100%' }} 
                ></div>
              )}
              
              {/* Working hours highlight - adjusted for perspective timezone if needed */}
              <div
                className="absolute h-full rounded-md"
                style={{
                  left: perspectiveTimezone 
                    ? `${((startHour - offsetHours + 24) % 24) * (100/24)}%` 
                    : `${(startHour / 24) * 100}%`,
                  width: `${((endHour - startHour) / 24) * 100}%`,
                  backgroundColor: timezone.color || (isDarkMode ? 'var(--working-hours-dark)' : 'var(--working-hours)'),
                  opacity: 0.8
                }}
              ></div>
              
              {/* Overlay optimal meeting times on each timezone row - adjusted for perspective */}
              {timezones.length > 1 && optimalMeetingTimes.map((range, rangeIndex) => {
                let adjustedStart = range.start;
                let adjustedEnd = range.end;
                
                if (perspectiveTimezone) {
                  adjustedStart = (range.start - offsetHours + 24) % 24;
                  adjustedEnd = (range.end - offsetHours + 24) % 24;
                  
                  // Handle case where the range crosses midnight in the perspective timezone
                  if (adjustedEnd < adjustedStart) {
                    adjustedEnd += 24;
                  }
                }
                
                return (
                  <div
                    key={`optimal-${rangeIndex}`}
                    style={{
                      position: 'absolute',
                      height: '100%',
                      left: `${(adjustedStart % 24) * (100/24)}%`,
                      width: `${((adjustedEnd - adjustedStart) % 24) * (100/24)}%`,
                      borderTop: '4px dotted',
                      borderBottom: '4px dotted',
                      borderColor: isDarkMode ? '#60a5fa' : '#2563eb',
                      opacity: isDarkMode ? 0.8 : 1,
                      zIndex: 5,
                      backgroundColor: isDarkMode ? 'transparent' : 'rgba(59, 130, 246, 0.1)'
                    }}
                  ></div>
                );
              })}
              
              {/* Current time indicator - adjusted for perspective */}
              {date.toFormat('yyyy-MM-dd') === now.toFormat('yyyy-MM-dd') && (
                <div
                  className="absolute h-full w-px bg-current-time dark:bg-current-time z-10"
                  style={{ 
                    left: perspectiveTimezone 
                      ? `${((currentHourInZone - offsetHours + 24) % 24) * (100/24)}%` 
                      : `${(currentHourInZone / 24) * 100}%` 
                  }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-current-time dark:bg-current-time -ml-1.25 mt-1"></div>
                </div>
              )}
              
              {/* Hour grid lines */}
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="absolute h-full w-px bg-border/50 dark:bg-border-dark/50"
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
          <h3 className="text-lg font-medium mb-3 text-text-primary dark:text-text-primary-dark flex items-center">
            Optimal Meeting Times
            {perspectiveTimezone && (
              <span className="ml-2 text-sm font-normal text-text-secondary dark:text-text-secondary-dark flex items-center">
                <span className="inline-flex items-center mr-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-0.5 text-primary dark:text-primary-light" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                  Showing in {perspectiveTimezone.city} time
                </span>
              </span>
            )}
          </h3>
          
          {optimalMeetingTimes.length > 0 ? (
            <div className="bg-background dark:bg-background-dark/50 rounded-md p-4 border border-border/20 dark:border-border-dark/20">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {optimalMeetingTimes.map((range, index) => (
                  <div 
                    key={index} 
                    className="bg-overlap/30 dark:bg-overlap/30 text-text-primary dark:text-text-primary-dark p-3 rounded border border-overlap/50 dark:border-overlap/50"
                  >
                    <div className="flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-overlap dark:text-overlap" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      <span className="font-medium">
                        {formatTime(range.start, true)} - {formatTime(range.end, true)}
                      </span>
                    </div>
                    <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1 ml-6">
                      {Math.round((range.end - range.start) * 60)} min slot
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-background dark:bg-background-dark/50 rounded-md p-4 text-center text-text-secondary dark:text-text-secondary-dark border border-border/20 dark:border-border-dark/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto mb-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p>No overlapping working hours found across all time zones.</p>
              <p className="mt-1 text-xs">Consider adjusting working hours or selecting different time zones.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TimezoneTimeline;
