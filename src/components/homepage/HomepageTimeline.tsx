import React, { useState, useEffect, useRef } from 'react';
import { DateTime } from 'luxon';
import { useSettings } from '../../context/SettingsContext';
import { TimezoneData } from '../../data/timezones';
import HomepageTimezoneSearch from './HomepageTimezoneSearch';

// Simplified timezone data structure for the homepage
interface TimelineTimezoneData extends TimezoneData {
  id: string;
  offsetMinutes: number;
  workingHoursStart: string;
  workingHoursEnd: string;
}

interface HomepageTimelineProps {
  timezones?: TimelineTimezoneData[];
}

const HomepageTimeline: React.FC<HomepageTimelineProps> = ({ timezones: propTimezones }) => {
  const { settings } = useSettings();
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<DateTime>(DateTime.now());
  const [selectedTimezones, setSelectedTimezones] = useState<TimelineTimezoneData[]>([]);
  const timelineRef = useRef<HTMLDivElement>(null);
  
  // Meeting drag selection states
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<{start: number, end: number} | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  // Get the time format from settings
  const timeFormat = settings?.timeFormat || '24h';
  
  // Get weekend days from settings
  const weekendDays = settings?.weekendDays || [0, 6]; // Default to Saturday and Sunday
  
  // Default timezones if none are provided
  const defaultTimezones: TimelineTimezoneData[] = [
    {
      id: '1',
      name: 'Pacific Time',
      city: 'San Francisco',
      country: 'United States',
      offset: 'GMT-8',
      offsetMinutes: -480,
      identifier: 'America/Los_Angeles',
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00'
    },
    {
      id: '2',
      name: 'Eastern Time',
      city: 'New York',
      country: 'United States',
      offset: 'GMT-5',
      offsetMinutes: -300,
      identifier: 'America/New_York',
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00'
    },
    {
      id: '3',
      name: 'Greenwich Mean Time',
      city: 'London',
      country: 'United Kingdom',
      offset: 'GMT+0',
      offsetMinutes: 0,
      identifier: 'Europe/London',
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00'
    },
    {
      id: '4',
      name: 'Japan Standard Time',
      city: 'Tokyo',
      country: 'Japan',
      offset: 'GMT+9',
      offsetMinutes: 540,
      identifier: 'Asia/Tokyo',
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00'
    }
  ];
  
  // Initialize timezones
  useEffect(() => {
    setSelectedTimezones(propTimezones || defaultTimezones);
  }, [propTimezones]);
  
  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(DateTime.now());
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Format hour based on 12h/24h preference
  const formatHour = (hour: number) => {
    if (timeFormat === '12h') {
      const period = hour >= 12 ? 'pm' : 'am';
      const h = hour % 12 || 12;
      return `${h}${period}`;
    }
    return `${hour.toString().padStart(2, '0')}:00`;
  };
  
  // Generate the hours array for the timeline
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  // Calculate the day of week for the given timezone and current date
  const getDayOfWeek = (timezone: TimelineTimezoneData) => {
    const tz = timezone.identifier;
    const localTime = currentTime.setZone(tz);
    return localTime.weekday % 7; // Convert to 0-6 where 0 is Sunday
  };
  
  // Check if a timezone is currently in a weekend day
  const isWeekendDay = (timezone: TimelineTimezoneData) => {
    const dayOfWeek = getDayOfWeek(timezone);
    return weekendDays.includes(dayOfWeek);
  };
  
  // Calculate working hours with weekend detection
  const getWorkingHoursStyle = (timezone: TimelineTimezoneData) => {
    if (isWeekendDay(timezone)) {
      return { left: '0%', width: '0%' }; // No working hours on weekends
    }
    
    const startHour = parseInt(timezone.workingHoursStart.split(':')[0]);
    const endHour = parseInt(timezone.workingHoursEnd.split(':')[0]);
    
    return {
      left: `${startHour * 4.16}%`,
      width: `${(endHour - startHour) * 4.16}%`
    };
  };
  
  // Get current hour position for the timezone
  const getCurrentTimePosition = (timezone: TimelineTimezoneData) => {
    const tz = timezone.identifier;
    const localTime = currentTime.setZone(tz);
    const hour = localTime.hour;
    const minute = localTime.minute;
    const position = (hour + minute / 60) * 4.16;
    return `${Math.min(position, 99.8)}%`;
  };
  
  // Calculate overlapping hours
  const calculateOverlaps = () => {
    if (selectedTimezones.length === 0) {
      return Array(24).fill(0);
    }
    
    // Create a tally of working hours for each timezone
    const hourTally = Array(24).fill(0);
    
    selectedTimezones.forEach(timezone => {
      if (!isWeekendDay(timezone)) {
        const startHour = parseInt(timezone.workingHoursStart.split(':')[0]);
        const endHour = parseInt(timezone.workingHoursEnd.split(':')[0]);
        
        for (let hour = startHour; hour < endHour; hour++) {
          hourTally[hour]++;
        }
      }
    });
    
    return hourTally;
  };
  
  // Calculate overlapping working hours
  const overlapCounts = calculateOverlaps();
  
  // Determine threshold for significant overlap
  const significantOverlapThreshold = selectedTimezones.length > 2
    ? Math.ceil(selectedTimezones.length * 0.66) // 2/3 of timezones for 3+ timezones
    : selectedTimezones.length; // All timezones for 1-2 timezones
  
  // Handle timezone selection
  const handleTimezoneSelect = (newTimezone: TimezoneData) => {
    // Check if the timezone is already added
    const isDuplicate = selectedTimezones.some(tz => tz.identifier === newTimezone.identifier);
    
    if (isDuplicate) {
      return; // Skip if already added
    }
    
    // Add default working hours
    const defaultStart = settings?.defaultStartTime || '09:00';
    const defaultEnd = settings?.defaultEndTime || '17:00';
    
    // Calculate offsetMinutes from timezone identifier
    const now = DateTime.now().setZone(newTimezone.identifier);
    const offsetMinutes = now.offset;
    
    const newTimelineTimezone: TimelineTimezoneData = {
      ...newTimezone,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate a unique ID
      workingHoursStart: defaultStart,
      workingHoursEnd: defaultEnd,
      offsetMinutes: offsetMinutes
    };
    
    setSelectedTimezones(prevTimezones => [...prevTimezones, newTimelineTimezone]);
  };
  
  // Handle removing a timezone
  const handleRemoveTimezone = (id: string) => {
    setSelectedTimezones(prevTimezones => prevTimezones.filter(tz => tz.id !== id));
  };
  
  // Handle clearing all timezones
  const handleClearAll = () => {
    setSelectedTimezones([]);
  };
  
  // Find best meeting times
  const findBestMeetingTimes = () => {
    if (selectedTimezones.length === 0) {
      return [];
    }
    
    // Find hours with maximum overlap
    const maxOverlap = Math.max(...overlapCounts);
    if (maxOverlap <= 0) return [];
    
    // Find continuous ranges with max overlap
    const bestRanges: {start: number, end: number}[] = [];
    let currentRange: {start: number, end: number} | null = null;
    
    hours.forEach(hour => {
      if (overlapCounts[hour] === maxOverlap) {
        if (currentRange === null) {
          currentRange = { start: hour, end: hour + 1 };
        } else {
          currentRange.end = hour + 1;
        }
      } else if (currentRange !== null) {
        bestRanges.push(currentRange);
        currentRange = null;
      }
    });
    
    // Don't forget to add the last range if it extends to the end
    if (currentRange !== null) {
      bestRanges.push(currentRange);
    }
    
    return bestRanges;
  };
  
  const bestMeetingTimes = findBestMeetingTimes();
  
  // Format meeting time range
  const formatTimeRange = (start: number, end: number) => {
    if (timeFormat === '12h') {
      const formatTime = (hour: number) => {
        const h = hour % 12 || 12;
        const period = hour >= 12 ? 'PM' : 'AM';
        return `${h}:00 ${period}`;
      };
      return `${formatTime(start)} - ${formatTime(end)}`;
    }
    
    return `${start.toString().padStart(2, '0')}:00 - ${end.toString().padStart(2, '0')}:00`;
  };
  
  // Handle meeting selection via drag
  const handleMouseDown = (hour: number) => {
    if (selectedTimezones.length === 0) return;
    
    setIsDragging(true);
    setDragStart(hour);
    setSelectedTimeRange({ start: hour, end: hour + 1 });
    
    // Show login modal immediately when user starts dragging
    setShowLoginModal(true);
  };
  
  const handleMouseMove = (hour: number) => {
    if (!isDragging || dragStart === null) return;
    
    // Update the selection range in the modal in real-time
    if (hour >= dragStart) {
      setSelectedTimeRange({ start: dragStart, end: hour + 1 });
    } else {
      setSelectedTimeRange({ start: hour, end: dragStart + 1 });
    }
  };
  
  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    // Modal is already showing, no need to set it here
  };
  
  // Handle mouse leaving the timeline
  const handleMouseLeave = () => {
    if (isDragging) {
      // Don't cancel the modal when mouse leaves, just stop the dragging
      setIsDragging(false);
    }
  };
  
  // Close login modal
  const closeLoginModal = () => {
    setShowLoginModal(false);
    setSelectedTimeRange(null);
  };
  
  // Format time range for the modal
  const formatMeetingTimeRange = () => {
    if (!selectedTimeRange) return '';
    
    const { start, end } = selectedTimeRange;
    return formatTimeRange(start, end);
  };

  return (
    <div className="space-y-4">
      {/* Timezone management */}
      <div className="mb-6">
        <HomepageTimezoneSearch onSelect={handleTimezoneSelect} />
        
        {/* Selected timezones header with clear button */}
        {selectedTimezones.length > 0 && (
          <div className="flex justify-between items-center mb-2 mt-6">
            <h3 className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
              Selected Timezones ({selectedTimezones.length})
            </h3>
            <button
              onClick={handleClearAll}
              className="text-sm text-error dark:text-error-dark hover:text-error/80 dark:hover:text-error-dark/80 flex items-center transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Clear All
            </button>
          </div>
        )}
      </div>
      
      {/* Empty state */}
      {selectedTimezones.length === 0 && (
        <div className="py-8 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-text-secondary/30 dark:text-text-secondary-dark/30 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-text-secondary dark:text-text-secondary-dark">
            Add timezones using the search above to visualize them
          </p>
        </div>
      )}
      
      {selectedTimezones.length > 0 && (
        <>
          {/* Timeline header */}
          <div className="flex" ref={timelineRef}>
            <div className="w-40 flex-shrink-0"></div>
            <div 
              className="flex-1 flex text-xs text-text-secondary dark:text-text-secondary-dark"
              onMouseLeave={handleMouseLeave}
            >
              {hours.map(hour => (
                <div 
                  key={hour} 
                  className={`flex-1 text-center cursor-pointer ${isDragging ? 'select-none' : ''}`}
                  onMouseEnter={() => {
                    setHoveredHour(hour);
                    if (isDragging) handleMouseMove(hour);
                  }}
                  onMouseLeave={() => setHoveredHour(null)}
                  onMouseDown={() => handleMouseDown(hour)}
                  onMouseUp={handleMouseUp}
                >
                  {formatHour(hour)}
                </div>
              ))}
            </div>
          </div>
          
          {/* Timezones */}
          {selectedTimezones.map((timezone) => (
            <div key={timezone.id} className="flex items-center">
              <div className="w-40 pr-4 flex-shrink-0 flex justify-between items-center">
                <div>
                  <div className="font-medium text-text-primary dark:text-text-primary-dark">{timezone.city}</div>
                  <div className="text-xs text-text-secondary dark:text-text-secondary-dark">{timezone.offset}</div>
                </div>
                <button
                  onClick={() => handleRemoveTimezone(timezone.id)}
                  className="p-1 text-text-secondary hover:text-error dark:text-text-secondary-dark dark:hover:text-error-dark rounded-full hover:bg-background dark:hover:bg-background-dark transition-colors"
                  title="Remove timezone"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div 
                className="flex-1 h-10 bg-background dark:bg-background-dark rounded-md relative overflow-hidden"
                onMouseLeave={handleMouseLeave}
              >
                {/* Working hours */}
                <div 
                  className={`absolute h-full rounded-md bg-working-hours dark:bg-working-hours-dark ${isWeekendDay(timezone) ? 'opacity-30' : 'opacity-80'}`}
                  style={getWorkingHoursStyle(timezone)}
                ></div>
                
                {/* Vertical columns highlighting significant overlap times */}
                {hours.map(hour => {
                  const isSignificantOverlap = overlapCounts[hour] >= significantOverlapThreshold && overlapCounts[hour] > 0;
                  const isWorkingHoursOverlap = isSignificantOverlap && !isWeekendDay(timezone);
                  
                  return isSignificantOverlap ? (
                    <div
                      key={`overlap-${hour}`}
                      className={`absolute h-full border-l border-r border-dashed ${
                        isWorkingHoursOverlap
                          ? 'border-primary/30 dark:border-primary-light/30 bg-primary/5 dark:bg-primary-light/5'
                          : 'border-blue-500/30 dark:border-blue-400/30 bg-blue-500/5 dark:bg-blue-400/5'
                      }`}
                      style={{ 
                        left: `${hour * 4.16}%`,
                        width: '4.16%'
                      }}
                    ></div>
                  ) : null;
                })}
                
                {/* Current time indicator */}
                <div 
                  className="absolute h-full w-px bg-current-time dark:bg-current-time-dark z-10"
                  style={{ 
                    left: getCurrentTimePosition(timezone)
                  }}
                >
                  <div className="w-2 h-2 rounded-full bg-current-time dark:bg-current-time-dark -ml-1 mt-1"></div>
                </div>
                
                {/* Hour grid lines */}
                {hours.map(hour => (
                  <div
                    key={hour}
                    className={`absolute h-full w-px ${
                      hour === hoveredHour 
                        ? 'bg-primary/50 dark:bg-primary-light/50 z-20' 
                        : 'bg-border/50 dark:bg-border-dark/50'
                    } cursor-pointer`}
                    style={{ 
                      left: `${Math.min(hour * 4.16, 99.9)}%` 
                    }}
                    onMouseDown={() => handleMouseDown(hour)}
                    onMouseEnter={() => {
                      setHoveredHour(hour);
                      if (isDragging) handleMouseMove(hour);
                    }}
                    onMouseUp={handleMouseUp}
                  ></div>
                ))}
                
                {/* Selection overlay when dragging */}
                {isDragging && selectedTimeRange && (
                  <div 
                    className="absolute h-full bg-primary/20 dark:bg-primary-light/20 border border-primary/30 dark:border-primary-light/30 z-30"
                    style={{
                      left: `${selectedTimeRange.start * 4.16}%`,
                      width: `${(selectedTimeRange.end - selectedTimeRange.start) * 4.16}%`
                    }}
                  ></div>
                )}
              </div>
            </div>
          ))}
          
          {/* Optimal meeting times */}
          <div className="mt-4 flex items-center p-2 rounded-md">
            <div className="w-40 pr-4 flex-shrink-0">
              <div className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
                Overlap
              </div>
            </div>
            <div className="flex-1 h-6 bg-background dark:bg-background-dark rounded-md relative overflow-hidden">
              {/* Overlap visualization */}
              {hours.map(hour => {
                const overlapPercentage = selectedTimezones.length > 0 
                  ? (overlapCounts[hour] / selectedTimezones.length) * 100
                  : 0;
                const isSignificantOverlap = overlapCounts[hour] >= significantOverlapThreshold && overlapCounts[hour] > 0;
                
                return (
                  <div
                    key={`overlap-indicator-${hour}`}
                    className={`absolute h-full ${
                      overlapPercentage > 80 
                        ? 'bg-success dark:bg-success-dark' 
                        : overlapPercentage > 50 
                          ? 'bg-success/70 dark:bg-success-dark/70' 
                          : overlapPercentage > 25 
                            ? 'bg-success/40 dark:bg-success-dark/40' 
                            : 'bg-success/20 dark:bg-success-dark/20'
                    } ${
                      isSignificantOverlap ? 'border-x border-dashed border-success/50 dark:border-success-dark/50' : ''
                    }`}
                    style={{ 
                      left: `${hour * 4.16}%`,
                      width: '4.16%',
                      opacity: Math.max(0.1, overlapPercentage / 100)
                    }}
                  ></div>
                );
              })}
            </div>
          </div>
          
          {/* Optimal meeting time suggestion */}
          {bestMeetingTimes.length > 0 ? (
            <div className="mt-4 p-4 bg-success/5 dark:bg-success-dark/10 border border-success/20 dark:border-success-dark/20 rounded-card text-center">
              <h3 className="text-sm font-medium text-text-primary dark:text-text-primary-dark mb-2">Optimal Meeting Times</h3>
              <div className="flex items-start flex-col gap-2">
                {bestMeetingTimes.map((range, index) => (
                  <div key={index} className="flex items-center text-sm text-success dark:text-success-dark">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <span>
                      {formatTimeRange(range.start, range.end)} UTC 
                      ({overlapCounts[range.start]} of {selectedTimezones.length} timezones available)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-4 p-4 bg-error/5 dark:bg-error-dark/10 border border-error/20 dark:border-error-dark/20 rounded-card">
              <h3 className="text-sm font-medium text-text-primary dark:text-text-primary-dark mb-2">No Common Working Hours</h3>
              <div className="flex items-center text-sm text-error dark:text-error-dark">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>
                  There are no times when all selected timezones are within working hours
                </span>
              </div>
            </div>
          )}
          
          {/* Meeting creation hint */}
          <div className="mt-3 text-center text-sm text-text-secondary dark:text-text-secondary-dark">
            <span className="inline-flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-primary dark:text-primary-light" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h8V3a1 1 0 112 0v1h1a2 2 0 012 2v10a2 2 0 01-2 2H3a2 2 0 01-2-2V6a2 2 0 012-2h1V3a1 1 0 011-1zm11 14a1 1 0 01-1 1H5a1 1 0 01-1-1V8h12v8z" clipRule="evenodd" />
              </svg>
              Click and drag on the timeline to create meetings (requires account)
            </span>
          </div>
          
        </>
      )}
      
      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full p-6 relative animate-fade-in-up">
            <button 
              onClick={closeLoginModal}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
            
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-primary/10 dark:bg-primary-light/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-display font-semibold text-text-primary dark:text-text-primary-dark mb-2">Create a Meeting</h3>
              {selectedTimeRange && (
                <p className="text-text-secondary dark:text-text-secondary-dark">
                  For {formatMeetingTimeRange()} UTC
                </p>
              )}
            </div>
            
            <div className="bg-background/50 dark:bg-background-dark/50 p-4 rounded-card mb-6">
              <p className="text-text-primary dark:text-text-primary-dark text-center">
                Please sign in or create an account to schedule meetings across timezones and save your configurations.
              </p>
            </div>
            
            <div className="flex flex-col gap-3">
              <a 
                href="/register" 
                className="w-full py-3 px-4 bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white dark:text-gray-800 font-medium rounded-md transition-colors duration-200 text-center"
              >
                Create Account
              </a>
              <a 
                href="/login" 
                className="w-full py-3 px-4 border border-primary text-primary hover:bg-primary/5 dark:border-primary-light dark:text-primary-light dark:hover:bg-primary-light/5 font-medium rounded-md transition-colors duration-200 text-center"
              >
                Sign In
              </a>
            </div>
          </div>
        </div>
      )}
      
      {/* Sign up CTA for homepage visitors */}
      <div className="mt-6 p-4 bg-primary/5 dark:bg-primary-light/10 border border-primary/20 dark:border-primary-light/20 rounded-card text-center">
        <p className="text-text-primary dark:text-text-primary-dark mb-2">
          Sign up to save your configurations, create and schedule meetings across timezones
        </p>
        <div className="flex justify-center gap-3 mt-3">
          <a 
            href="/register" 
            className="px-4 py-2 bg-primary text-white dark:bg-primary-light dark:text-gray-900 rounded-md hover:bg-primary/90 dark:hover:bg-primary-light/90 transition-colors"
          >
            Register
          </a>
          <a 
            href="/login" 
            className="px-4 py-2 border border-primary text-primary dark:border-primary-light dark:text-primary-light rounded-md hover:bg-primary/5 dark:hover:bg-primary-light/5 transition-colors"
          >
            Login
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomepageTimeline;
