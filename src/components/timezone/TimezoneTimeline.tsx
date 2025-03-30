import React, { useState, useEffect, useRef, useMemo } from 'react';
import { DateTime } from 'luxon';
import { TimezoneData } from '../../data/timezones';
import { useSettings } from '../../context/SettingsContext';
import { meetingService } from '../../services/meetingService';
import { useAuth } from '../../context/AuthContext';

// Alert/modal for notifications
interface AlertProps {
  message: string;
  type: 'warning' | 'error' | 'info';
  onClose: () => void;
}

const Alert: React.FC<AlertProps> = ({ message, type, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
        <div className={`mb-4 ${
          type === 'warning' ? 'text-amber-500' : 
          type === 'error' ? 'text-red-500' : 
          'text-blue-500'
        }`}>
          {type === 'warning' && (
            <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>
          )}
          {type === 'error' && (
            <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          )}
          {type === 'info' && (
            <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          )}
        </div>
        <p className="text-center text-text-primary dark:text-text-primary-dark mb-6">{message}</p>
        <div className="flex justify-center">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-primary dark:bg-primary-light text-white rounded-md hover:bg-primary/90 dark:hover:bg-primary-light/90"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

interface TimelineTimezoneData extends TimezoneData {
  workingHoursStart: string;
  workingHoursEnd: string;
  color?: string;
}

// Interface for meeting data
interface Meeting {
  id: string;
  title: string;
  startHour: number;
  endHour: number;
  date: DateTime;
  color: string;
  timezoneConfigId?: string; // Reference to the config this meeting belongs to
  isPersisted?: boolean; // Flag to indicate if the meeting is saved to the database
}

interface TimezoneTimelineProps {
  timezones: TimelineTimezoneData[];
  date: DateTime;
  timezoneConfigId?: string; // Pass the configuration ID if available
  onMeetingsChange?: (meetings: Meeting[]) => void; // Callback to notify parent of meetings changes
}

const TimezoneTimeline: React.FC<TimezoneTimelineProps> = ({ 
  timezones, 
  date, 
  timezoneConfigId,
  onMeetingsChange
}) => {
  const { isDarkMode, settings } = useSettings();
  const { user } = useAuth();
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<{start: number, end: number} | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [currentTime, setCurrentTime] = useState<DateTime>(DateTime.now());
  
  // Get the time format from settings
  const timeFormat = settings?.timeFormat || '24h';
  
  // Get weekend days from settings
  const weekendDays = settings?.weekendDays || [0, 6]; // Default to Saturday and Sunday
  
  // Meeting-related state
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [isCreatingMeeting, setIsCreatingMeeting] = useState(false);
  const [newMeetingDraft, setNewMeetingDraft] = useState<Omit<Meeting, 'id' | 'color'> | null>(null);
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [showMeetingDetails, setShowMeetingDetails] = useState(false);
  const [isEditingMeeting, setIsEditingMeeting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Alert state
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'warning' | 'error' | 'info'>('warning');
  
  // Confirmation dialog for clearing all meetings
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false);
  
  // Meeting colors
  const meetingColors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-rose-500',
    'bg-amber-500',
    'bg-cyan-500',
    'bg-emerald-500',
    'bg-indigo-500',
  ];

  // Load meetings from the API when the component mounts or when the config changes
  useEffect(() => {
    let isMounted = true;
    
    const loadMeetings = async () => {
      if (!timezoneConfigId || !user) return;
      
      try {
        setIsLoading(true);
        setError(null);
        
        const loadedMeetings = await meetingService.getMeetingsByConfig(timezoneConfigId);
        
        if (isMounted) {
          // Transform API meetings to component format
          const formattedMeetings = loadedMeetings.map(meeting => {
            // Convert hex color to Tailwind class (e.g., #3B82F6 to bg-blue-500)
            let colorClass = 'bg-blue-500'; // Default color
            
            if (meeting.color) {
              // Check if the color is already a Tailwind class
              if (meeting.color.startsWith('bg-')) {
                colorClass = meeting.color;
              } else {
                // Map common hex colors to Tailwind bg classes
                const colorMap: Record<string, string> = {
                  '#3B82F6': 'bg-blue-500',
                  '#10B981': 'bg-green-500',
                  '#8B5CF6': 'bg-purple-500',
                  '#F43F5E': 'bg-rose-500',
                  '#F59E0B': 'bg-amber-500',
                  '#06B6D4': 'bg-cyan-500',
                  '#059669': 'bg-emerald-500',
                  '#6366F1': 'bg-indigo-500',
                };
                
                // Find the closest matching color or use default
                colorClass = colorMap[meeting.color.toUpperCase()] || 'bg-blue-500';
                
                // If the color starts with '#' but isn't in our map, attempt a direct conversion 
                // by removing the # and adding the bg- prefix
                if (meeting.color.startsWith('#') && !colorMap[meeting.color.toUpperCase()]) {
                  // Extract color name if it looks like "#blue-500" format
                  const match = meeting.color.match(/#([\w-]+)/);
                  if (match && match[1]) {
                    colorClass = `bg-${match[1]}`;
                  }
                }
              }
            }
            
            // Generate a local ID if the meeting is missing one
            const meetingId = meeting.id || `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            return {
              id: meetingId,
              title: meeting.title || 'Untitled Meeting',
              startHour: meeting.startDateTime.hour,
              endHour: meeting.endDateTime.hour,
              date: meeting.startDateTime,
              color: colorClass,
              timezoneConfigId,
              isPersisted: true // Mark as already persisted in the database
            };
          });
          
          setMeetings(formattedMeetings);
        }
      } catch (err) {
        console.error('Error loading meetings:', err);
        if (isMounted) {
          setError('Failed to load meetings. Please try refreshing the page.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    
    loadMeetings();
    
    return () => {
      isMounted = false;
    };
  }, [timezoneConfigId, user]);

  // Notify parent component when meetings change
  useEffect(() => {
    if (onMeetingsChange) {
      onMeetingsChange(meetings);
    }
  }, [meetings, onMeetingsChange]);
  
  // Edit an existing meeting
  const startEditingMeeting = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
    setMeetingTitle(meeting.title);
    setIsEditingMeeting(true);
    setShowMeetingDetails(false);
    setShowMeetingForm(true);
  };
  
  const updateMeeting = () => {
    if (!selectedMeeting) return;
    
    const updatedMeeting = {
      ...selectedMeeting,
      title: meetingTitle || 'Untitled Meeting',
      // Mark as needing to be saved when edited
      isPersisted: selectedMeeting.id?.toString().startsWith('local-') ? false : selectedMeeting.isPersisted
    };
    
    console.log('Updating meeting locally:', updatedMeeting);
    
    // Update locally first
    const updatedMeetings = meetings.map(m => m.id === updatedMeeting.id ? updatedMeeting : m);
    setMeetings(updatedMeetings);
    
    // Notify parent component of the change
    if (onMeetingsChange) {
      onMeetingsChange(updatedMeetings);
      console.log('Notified parent of meeting update');
    }
    
    // Clear editing state
    setSelectedMeeting(null);
    setMeetingTitle('');
    setIsEditingMeeting(false);
    setShowMeetingForm(false);
  };
  
  // View meeting details
  const viewMeetingDetails = (meeting: Meeting) => {
    // Ensure the meeting has a valid ID before proceeding
    if (!meeting) {
      console.error('Cannot view details: Meeting is undefined');
      return;
    }
    
    // If the meeting doesn't have an ID, generate one
    if (!meeting.id) {
      console.warn('Meeting missing ID, generating one:', meeting);
      meeting.id = `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    
    // Make a safe copy of the meeting to avoid reference issues
    const meetingCopy = { 
      ...meeting,
      id: meeting.id // Ensure ID is copied
    };
    
    console.log('Viewing meeting details:', meetingCopy);
    setSelectedMeeting(meetingCopy);
    setShowMeetingDetails(true);
  };
  
  // Clock icon for visual time indicator
  const renderClockIcon = (hour: number, timezone?: string) => {
    // If timezone is provided, convert the hour to that timezone
    let localHour = hour;
    
    if (timezone) {
      localHour = date.set({ hour }).setZone(timezone).hour;
    }
    
    // Calculate the rotation angles for the hour hand (0-360 degrees)
    const hourAngle = ((localHour % 12) / 12) * 360;
    
    // Determine if it's AM or PM for color
    const isPM = localHour >= 12;
    
    // Check if this hour is within working hours when timezone is provided
    let isWorkingHour = false;
    let isWeekendHour = false;
    
    if (timezone) {
      const tz = timezones.find(t => t.identifier === timezone);
      if (tz) {
        isWorkingHour = isWithinWorkingHours(tz, hour);
        isWeekendHour = isWeekend(timezone, hour);
      }
    }
    
    // Determine clock color based on working hours and time of day
    let clockColor = '';
    if (isWorkingHour) {
      if (isWeekendHour) {
        clockColor = 'text-orange-500 dark:text-orange-400'; // Weekend working hours
      } else {
        clockColor = 'text-yellow-500 dark:text-yellow-400'; // Regular working hours
      }
    } else {
      clockColor = isPM ? 'text-indigo-500 dark:text-indigo-400' : 'text-blue-500 dark:text-blue-400'; // Regular hours
    }
    
    return (
      <svg className={`w-3 h-3 inline-block mr-1 ${clockColor}`} 
        viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/>
        <path 
          d={`M12 12 L12 7`} 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round"
          transform={`rotate(${hourAngle}, 12, 12)`}
        />
      </svg>
    );
  };
  
  // Mouse down handler to start dragging
  const handleMouseDown = (hour: number) => {
    setDragStart(hour);
    setSelectedTimeRange({ start: hour, end: hour });
    setIsDragging(true);
  };
  
  // Mouse move handler for dragging
  const handleMouseMove = (hour: number) => {
    if (isDragging && dragStart !== null) {
      const start = Math.min(dragStart, hour);
      const end = Math.max(dragStart, hour);
      setSelectedTimeRange({ start, end });
    }
  };
  
  // Mouse up handler to end dragging
  const handleMouseUp = () => {
    if (isDragging && selectedTimeRange && dragStart !== null) {
      // Check if timezone configuration has been saved
      if (!timezoneConfigId) {
        // Show alert to notify user they need to save the configuration first
        setAlertMessage('Please save your timezone configuration before creating meetings. Click "Save as New" or select an existing configuration.');
        setAlertType('warning');
        setShowAlert(true);
        
        // Reset the dragging state
        setSelectedTimeRange(null);
        setIsDragging(false);
        return;
      }
      
      // Create a draft meeting
      const draft = {
        startHour: selectedTimeRange.start,
        endHour: selectedTimeRange.end + 1, // End hour is exclusive
        date,
        title: 'New Meeting' // Default title for draft
      };
      
      setNewMeetingDraft(draft);
      setIsCreatingMeeting(true);
      setShowMeetingForm(true);
    }
    setIsDragging(false);
  };
  
  // Generate a random color for a new meeting
  const getRandomMeetingColor = () => {
    return meetingColors[Math.floor(Math.random() * meetingColors.length)];
  };
  
  // Create a new meeting from the draft
  const createMeeting = () => {
    if (!newMeetingDraft || !timezoneConfigId) return;
    
    const color = getRandomMeetingColor();
    
    // Create a local meeting object (not yet persisted to database)
    const newMeeting: Meeting = {
      id: `local-${Date.now()}`, // Local ID until saved to database
      title: meetingTitle || 'Untitled Meeting',
      startHour: newMeetingDraft.startHour,
      endHour: newMeetingDraft.endHour,
      date: newMeetingDraft.date,
      color,
      timezoneConfigId,
      isPersisted: false // Mark as not yet persisted
    };
    
    // Update local state only
    setMeetings([...meetings, newMeeting]);
    setNewMeetingDraft(null);
    setMeetingTitle('');
    setIsCreatingMeeting(false);
    setShowMeetingForm(false);
    setSelectedTimeRange(null);
  };
  
  // Cancel meeting creation
  const cancelMeetingCreation = () => {
    setNewMeetingDraft(null);
    setMeetingTitle('');
    setIsCreatingMeeting(false);
    setShowMeetingForm(false);
    setSelectedTimeRange(null);
  };
  
  // Delete a meeting
  const deleteMeeting = async (id: string) => {
    // Make sure we have a valid ID
    if (!id) {
      console.error('Invalid meeting ID for deletion');
      setError('Cannot delete meeting: Invalid ID');
      return;
    }
    
    try {
      console.log('Deleting meeting with ID:', id);
      
      // First update UI immediately to give feedback
      setMeetings(prevMeetings => prevMeetings.filter(meeting => meeting.id !== id));
      
      // If the meeting is persisted in the database (doesn't have a local ID), delete it there too
      if (!id.startsWith('local-')) {
        try {
          await meetingService.deleteMeeting(id);
          console.log('Meeting deleted from database:', id);
        } catch (err) {
          console.error('API error when deleting meeting:', err);
          setError('Failed to delete meeting from the server. The meeting will be removed locally.');
        }
      } else {
        console.log('Local meeting deleted (not from database):', id);
      }
      
      // Notify parent component of the change
      if (onMeetingsChange) {
        onMeetingsChange(meetings.filter(meeting => meeting.id !== id));
      }
    } catch (err) {
      console.error('Error in delete meeting function:', err);
      setError('Failed to delete meeting. Please try again.');
    }
  };
  
  // Clear all meetings with confirmation
  const showClearAllMeetingsConfirmation = () => {
    setShowClearAllConfirm(true);
  };
  
  // Execute clear all meetings
  const clearAllMeetings = () => {
    console.log('Clearing all meetings');
    setMeetings([]);
    
    if (onMeetingsChange) {
      onMeetingsChange([]);
    }
    
    setShowClearAllConfirm(false);
  };
  
  // Add mouse up event listener to document
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
      }
    };
    
    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging]);
  
  // Check if an hour is within working hours for a timezone
  const isWithinWorkingHours = (timezone: TimelineTimezoneData, hour: number): boolean => {
    const startHour = parseInt(timezone.workingHoursStart.split(':')[0], 10);
    const endHour = parseInt(timezone.workingHoursEnd.split(':')[0], 10);
    
    // Convert the hour index to the local hour in this timezone
    const localHour = date.set({ hour }).setZone(timezone.identifier).hour;
    
    // Handle cases where working hours cross midnight
    if (startHour > endHour) {
      return localHour >= startHour || localHour < endHour;
    }
    
    return localHour >= startHour && localHour < endHour;
  };

  // Convert an hour from one timezone to another
  const convertHour = (fromTimezone: string, toTimezone: string, hour: number): number => {
    // Use the selected date with the given hour in the source timezone
    const sourceTime = date.set({ hour }).setZone(fromTimezone);
    // Convert to target timezone
    const targetTime = sourceTime.setZone(toTimezone);
    return targetTime.hour;
  };
  
  // Check if a date is a weekend
  const isWeekend = (timezone: string, hour: number): boolean => {
    const time = date.setZone(timezone).set({ hour });
    return weekendDays.includes(time.weekday % 7); // Convert ISO weekday (1-7) to JS weekday (0-6)
  };
  
  // Calculate the total working hours for a timezone
  const calculateWorkingHours = (timezone: TimelineTimezoneData): number => {
    const startHour = parseInt(timezone.workingHoursStart.split(':')[0], 10);
    const endHour = parseInt(timezone.workingHoursEnd.split(':')[0], 10);
    
    // Count the number of working hour cells that will be displayed
    let workingHoursCount = 0;
    
    // Handle cases where working hours cross midnight
    if (startHour > endHour) {
      for (let hour = 0; hour < 24; hour++) {
        if (hour >= startHour || hour < endHour) {
          workingHoursCount++;
        }
      }
    } else {
      // Standard case (e.g., 9:00-17:00)
      workingHoursCount = endHour - startHour;
    }
    
    return workingHoursCount;
  };
  
  // Find overlapping working hours across all timezones
  const findOverlappingHours = (): { hour: number, count: number }[] => {
    if (timezones.length === 0) return [];
    
    const overlapMap = new Map<number, number>();
    
    // Initialize all hours with 0 count
    for (let i = 0; i < 24; i++) {
      overlapMap.set(i, 0);
    }
    
    // For each timezone, increment the count for each working hour
    timezones.forEach(timezone => {
      // Check each hour in the timeline (0-23) to see if it's a working hour in this timezone
      for (let hour = 0; hour < 24; hour++) {
        // Use our isWithinWorkingHours function that handles timezone conversion
        if (isWithinWorkingHours(timezone, hour)) {
          overlapMap.set(hour, (overlapMap.get(hour) || 0) + 1);
        }
      }
    });
    
    // Convert map to array of objects
    const result = Array.from(overlapMap.entries()).map(([hour, count]) => ({ hour, count }));
    return result;
  };
  
  const overlappingHours = useMemo(() => findOverlappingHours(), [timezones, date]);
  
  // Find the best meeting time (max overlap during working hours)
  const suggestedMeetingTimes = useMemo(() => {
    if (timezones.length < 2) return [];
    
    // Find all hours where we have at least 75% of timezones overlapping
    const minOverlapThreshold = Math.max(2, Math.ceil(timezones.length * 0.75));
    const fullOverlapThreshold = timezones.length;
    
    // First, get hours with complete overlap (all timezones)
    let bestHours = overlappingHours
      .filter(h => h.count >= fullOverlapThreshold)
      .map(h => h.hour);
    
    // If no full overlap exists, find hours with the most overlap (at least 75%)
    if (bestHours.length === 0) {
      const maxOverlap = Math.max(...overlappingHours.map(h => h.count));
      if (maxOverlap >= minOverlapThreshold) {
        bestHours = overlappingHours
          .filter(h => h.count === maxOverlap)
          .map(h => h.hour);
      }
    }
    
    // Sort hours by proximity to midday in UTC (more convenient times)
    bestHours.sort((a, b) => {
      const aHourInUTC = date.set({ hour: a }).toUTC().hour;
      const bHourInUTC = date.set({ hour: b }).toUTC().hour;
      
      // Calculate distance from noon (12 PM)
      const aDistFromNoon = Math.abs(aHourInUTC - 12);
      const bDistFromNoon = Math.abs(bHourInUTC - 12);
      
      return aDistFromNoon - bDistFromNoon;
    });
    
    return bestHours;
  }, [overlappingHours, timezones, date]);
  
  // The primary suggested meeting time (best of the suggested times)
  const bestMeetingTime = suggestedMeetingTimes.length > 0 ? suggestedMeetingTimes[0] : null;
  
  // Update current time every minute
  useEffect(() => {
    // Set initial current time
    setCurrentTime(DateTime.now());
    
    // Update current time every minute
    const interval = setInterval(() => {
      setCurrentTime(DateTime.now());
    }, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);
  
  // Calculate current time position for a timeline (as percentage)
  const getCurrentTimePosition = (timezone: string): number => {
    // Get the current time in the specified timezone
    const timeInTimezone = currentTime.setZone(timezone);
    
    // Calculate the position based on hour and minutes
    const hour = timeInTimezone.hour;
    const minute = timeInTimezone.minute;
    
    // Position as percentage (hour + minute percentage)
    return (hour + minute / 60) * (100 / 24);
  };

  // If no timezones are provided, show a message
  if (timezones.length === 0) {
    return (
      <div className="bg-gray-50 dark:bg-card-dark p-6 rounded-card shadow-card border border-border/30 dark:border-border-dark">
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
              No Timezones Selected
            </h3>
            <p className="text-text-secondary dark:text-text-secondary-dark max-w-md">
              Please add at least one timezone to visualize time comparisons.
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-gray-50 dark:bg-card-dark p-4 rounded-lg border border-border dark:border-border-dark overflow-hidden mb-4">
      <div className="mb-4 flex flex-wrap justify-between items-center">
        <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">
          Timezone Comparison
        </h3>
        
        {meetings.length > 0 && (
          <button
            onClick={showClearAllMeetingsConfirmation}
            className="px-3 py-1 bg-error/10 hover:bg-error/20 text-error dark:text-error-dark rounded-md border border-error/20 dark:border-error-dark/20 text-sm transition-colors flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Clear All Meetings
          </button>
        )}
      </div>
      
      {/* Status messages */}
      {error && (
        <div className="mb-4 p-2 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}
      
      {isLoading && (
        <div className="mb-4 p-2 bg-blue-100 border border-blue-400 text-blue-700 rounded">
          Loading...
        </div>
      )}
      
      {/* Unsaved meetings indicator */}
      {meetings.some(m => !m.isPersisted) && (
        <div className="mb-4 p-2 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded flex items-center justify-between">
          <span>You have unsaved meetings. Click "Update" or "Save as New" to persist them.</span>
        </div>
      )}
      
      {/* No configuration warning */}
      {!timezoneConfigId && (
        <div className="mb-4 p-2 bg-amber-100 border border-amber-400 text-amber-700 rounded">
          <span>Save your configuration first to enable meeting creation.</span>
        </div>
      )}
      
      {/* Date display */}
      <p className="text-sm text-text-secondary dark:text-text-secondary-dark mb-4">
        Selected date: {date.toFormat('EEEE, MMMM d, yyyy')}
      </p>
      
      {/* Timeline container */}
      <div 
        className="timeline-container overflow-x-auto" 
        ref={timelineRef}
        onMouseUp={handleMouseUp}
      >
        <div className="min-w-full table-fixed">
          {/* Remove the hours header row and replace with a spacer */}
          <div className="flex border-b border-border dark:border-border-dark">
            <div className="w-[110px] p-2 border-r border-border dark:border-border-dark">
              <span className="text-xs font-medium text-text-secondary dark:text-text-secondary-dark">Timezone</span>
            </div>
            <div className="flex flex-1">
              {Array.from({ length: 24 }).map((_, index) => (
                <div key={`spacer-${index}`} className="flex-1"></div>
              ))}
            </div>
          </div>
          
          {/* Timezone rows */}
          {timezones.map((timezone, tzIndex) => (
            <div 
              key={`timezone-${timezone.identifier}`} 
              className={`flex ${tzIndex % 2 === 0 ? 'bg-gray-100 dark:bg-gray-800/50' : 'bg-gray-200 dark:bg-gray-700/50'}`}
            >
              <div className="w-[110px] p-2 border-r border-border dark:border-border-dark flex flex-col justify-center">
                <div className="font-medium text-text-primary dark:text-text-primary-dark text-xs truncate">
                  {timezone.city}
                </div>
                <div className="text-xs text-text-secondary dark:text-text-secondary-dark truncate">
                  {timezone.offset}
                </div>
                <div className="mt-1 inline-flex items-center bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 text-xs px-1.5 py-0.5 rounded">
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  {calculateWorkingHours(timezone)}h
                </div>
              </div>
              <div className="flex flex-1 relative">
                {/* Overlap indicators - Adding a new vertical overlay for hours with good overlap */}
                {timezones.length > 1 && tzIndex === 0 && (
                  <div className="absolute inset-0 flex pointer-events-none z-10">
                    {overlappingHours.map((data, hourIndex) => {
                      // Only show overlap indicator if it includes at least 2/3 of timezones
                      const threshold = timezones.length > 2 ? Math.ceil(timezones.length * 2/3) : timezones.length;
                      const showOverlapIndicator = data.count >= threshold;
                      
                      // Count working hours overlap for visual intensity
                      const workingHoursCount = timezones.reduce((count, tz) => {
                        return count + (isWithinWorkingHours(tz, hourIndex) ? 1 : 0);
                      }, 0);
                      
                      // Strong indicator when all or most timezones have working hours overlap
                      const isStrongOverlap = workingHoursCount >= threshold;
                      
                      const width = 100 / 24; // Each hour is 1/24 of the width
                      const left = hourIndex * width;
                      
                      return showOverlapIndicator ? (
                        <div
                          key={`overlap-indicator-${hourIndex}`}
                          className={isStrongOverlap 
                            ? 'absolute top-0 bottom-0 bg-primary/15 dark:bg-primary-light/15' 
                            : 'absolute top-0 bottom-0 bg-blue-400/15 dark:bg-blue-500/15'
                          }
                          style={{
                            left: `${left}%`,
                            width: `${width}%`,
                            height: `${timezones.length * 100}%`
                          }}
                        ></div>
                      ) : null;
                    })}
                  </div>
                )}
                
                {/* Weekend background */}
                <div className="absolute inset-y-0 flex w-full">
                  {Array.from({ length: 24 }).map((_, hourIndex) => {
                    const isWeekendHour = isWeekend(timezone.identifier, hourIndex);
                    
                    return (
                      <div 
                        key={`bg-${timezone.identifier}-${hourIndex}`}
                        className={`h-full flex-1 ${
                          isWeekendHour 
                            ? 'bg-gray-100/50 dark:bg-gray-800/20' 
                            : ''
                        }`}
                      ></div>
                    );
                  })}
                </div>
                
                {/* Current time indicator */}
                <div 
                  className="absolute top-0 bottom-0 w-[1px] bg-gradient-to-b from-blue-400 via-indigo-500 to-blue-400/70 z-30 pointer-events-none animate-pulse"
                  style={{ 
                    left: `${getCurrentTimePosition(timezone.identifier)}%`,
                    boxShadow: '0 0 4px rgba(79, 70, 229, 0.6)'
                  }}
                >
                  {/* Top indicator */}
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                    <div className="w-2.5 h-2.5 bg-indigo-500 dark:bg-indigo-400 rounded-full shadow-md flex items-center justify-center">
                      <div className="w-1 h-1 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
                
                {/* Meetings rendered on top of the background */}
                <div className="absolute inset-0 flex flex-col">
                  {/* Group meetings by rows to handle overlapping */}
                  {(() => {
                    // Group meetings into rows to avoid overlap
                    const rows: Meeting[][] = [];
                    
                    // Sort meetings by start time and duration
                    const sortedMeetings = [...meetings].sort((a, b) => {
                      if (a.startHour !== b.startHour) return a.startHour - b.startHour;
                      return (b.endHour - b.startHour) - (a.endHour - a.startHour);
                    });
                    
                    // Place each meeting in a row where it doesn't overlap
                    sortedMeetings.forEach(meeting => {
                      let placed = false;
                      for (let i = 0; i < rows.length; i++) {
                        const row = rows[i];
                        const lastMeeting = row[row.length - 1];
                        if (meeting.startHour > lastMeeting.endHour) {
                          row.push(meeting);
                          placed = true;
                          break;
                        }
                      }
                      
                      if (!placed) {
                        rows.push([meeting]);
                      }
                    });
                    
                    // Render meetings by row
                    return rows.map((row, rowIndex) => (
                      <div key={`meeting-row-${rowIndex}-${timezone.identifier}`} className="flex-1 relative">
                        {row.map(meeting => {
                          const width = (meeting.endHour - meeting.startHour + 1) * (100 / 24); // Width as percentage
                          const left = (meeting.startHour * (100 / 24)); // Left position as percentage
                          
                          return (
                            <div
                              key={`meeting-${meeting.id}-${timezone.identifier}-${rowIndex}`}
                              className={`absolute h-[80%] top-[10%] ${meeting.color} shadow-sm rounded-sm text-white cursor-pointer flex items-center px-2 overflow-hidden transition-all hover:brightness-90 z-20`}
                              style={{ 
                                left: `${left}%`, 
                                width: `${width}%`
                              }}
                              onClick={() => viewMeetingDetails(meeting)}
                            >
                              <div className="text-xs font-medium truncate w-full flex items-center">
                                {meeting.endHour - meeting.startHour > 0 && (
                                  <span className="text-[10px] opacity-80 font-normal mr-1">
                                    {meeting.endHour - meeting.startHour}h
                                  </span>
                                )}
                                {meeting.title}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ));
                  })()}
                </div>
                
                {/* Hour cells */}
                {Array.from({ length: 24 }).map((_, hourIndex) => {
                  const isWorkingHour = isWithinWorkingHours(timezone, hourIndex);
                  const isHovered = hoveredHour === hourIndex;
                  const isSelected = selectedTimeRange && hourIndex >= selectedTimeRange.start && hourIndex <= selectedTimeRange.end;
                  const isWeekendHour = isWeekend(timezone.identifier, hourIndex);
                  const isSuggestedMeetingTime = suggestedMeetingTimes.includes(hourIndex) && isWorkingHour;
                  
                  // Get the equivalent hour in this timezone
                  const localHour = date.set({ hour: hourIndex }).setZone(timezone.identifier).hour;
                  
                  // Format hour for display
                  const displayHour = timeFormat === '12h' 
                    ? localHour === 0 ? '12a' : localHour > 12 ? `${localHour - 12}p` : localHour === 12 ? '12p' : `${localHour}a`
                    : `${localHour.toString().padStart(2, '0')}`;
                  
                  return (
                    <div 
                      key={`cell-${timezone.identifier}-${hourIndex}`}
                      className={`hour-cell flex-1 p-1 text-center border-r border-border/20 dark:border-border-dark/20 flex items-center justify-center relative ${
                        isHovered ? 'bg-primary/10 dark:bg-primary-light/10' : ''
                      } ${
                        isSelected ? 'bg-primary/15 dark:bg-primary-light/15' : ''
                      } ${
                        isSuggestedMeetingTime ? 'bg-primary/15 dark:bg-primary-light/15' : ''
                      }`}
                      onMouseEnter={() => setHoveredHour(hourIndex)}
                      onMouseLeave={() => setHoveredHour(null)}
                      onMouseDown={() => handleMouseDown(hourIndex)}
                      onMouseMove={() => handleMouseMove(hourIndex)}
                    >
                      {/* Hour label in top-right corner */}
                      <div className="absolute top-0 right-1 text-[9px] font-mono text-text-secondary/70 dark:text-text-secondary-dark/70">
                        {displayHour}
                      </div>
                      
                      {!isHovered && (
                        <div className={`text-xs ${isWorkingHour ? 'text-yellow-500 dark:text-yellow-400' : 'text-blue-500/70 dark:text-blue-400/70'}`}>
                          {renderClockIcon(hourIndex, timezone.identifier)}
                        </div>
                      )}
                      
                      {isHovered && (
                        <div className="text-xs font-mono text-text-primary dark:text-text-primary-dark font-medium">
                          {timeFormat === '12h' 
                            ? localHour === 0 ? '12' : 
                              localHour > 12 ? `${localHour - 12}` : 
                              localHour === 12 ? '12' : 
                              `${localHour}`
                            : `${localHour.toString().padStart(2, '0')}`
                          }
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          
          {/* Overlap indicator bar */}
          {timezones.length > 1 && (
            <div className="flex mt-2 pt-2 border-t border-border dark:border-border-dark">
              <div className="w-[110px] p-2 border-r border-border dark:border-border-dark">
                <span className="text-xs font-medium text-text-primary dark:text-text-primary-dark">Overlap</span>
              </div>
              <div className="flex flex-1">
                {overlappingHours.map((data, index) => {
                  // Calculate percentage of timezones that overlap
                  const baseIntensity = data.count > 0 ? (data.count / timezones.length) : 0;
                  const opacity = data.count === 0 ? 0.1 : 0.3 + (baseIntensity * 0.7); // Scale from 0.3 to 1.0
                  
                  // Count how many timezones have this hour as a working hour
                  const workingHoursCount = timezones.reduce((count, tz) => {
                    return count + (isWithinWorkingHours(tz, index) ? 1 : 0);
                  }, 0);
                  
                  // Use a special color when all overlaps are during working hours
                  const isAllWorkingHours = data.count > 0 && workingHoursCount === data.count;
                  
                  // Calculate threshold for significant overlap
                  const threshold = timezones.length > 2 ? Math.ceil(timezones.length * 2/3) : timezones.length;
                  const isSignificantOverlap = data.count >= threshold && workingHoursCount >= threshold;
                  const isSuggestedTime = suggestedMeetingTimes.includes(index);
                  
                  return (
                    <div 
                      key={`overlap-${index}`}
                      className={`flex-1 p-1 text-center ${
                        hoveredHour === index ? 'bg-primary/10 dark:bg-primary-light/10' : ''
                      } ${
                        selectedTimeRange && index >= selectedTimeRange.start && index <= selectedTimeRange.end 
                          ? 'bg-primary/15 dark:bg-primary-light/15' : ''
                      } ${
                        isSignificantOverlap ? 'bg-primary/15 dark:bg-primary-light/15' : ''
                      } ${
                        isSuggestedTime ? 'bg-primary/20 dark:bg-primary-light/20 border-t-2 border-b-2 border-primary dark:border-primary-light' : ''
                      }`}
                      onMouseEnter={() => setHoveredHour(index)}
                      onMouseLeave={() => setHoveredHour(null)}
                      onMouseDown={() => handleMouseDown(index)}
                      onMouseMove={() => handleMouseMove(index)}
                    >
                      <div 
                        className={`h-4 ${data.count === timezones.length ? 'bg-yellow-500 dark:bg-yellow-400' : isAllWorkingHours ? 'bg-primary/70 dark:bg-primary-light/70' : 'bg-primary dark:bg-primary-light'} rounded relative`} 
                        style={{ opacity: data.count === timezones.length ? 1 : opacity }}
                      >
                        {data.count > 0 && (
                          <span className={`absolute inset-0 flex items-center justify-center text-xs font-medium ${
                            data.count === timezones.length ? 'text-gray-900 dark:text-gray-900' : opacity > 0.6 ? 'text-white dark:text-white' : 'text-primary dark:text-primary-light'
                          }`}>
                            {data.count === timezones.length ? 'All' : data.count}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Time selection info */}
      {selectedTimeRange && (
        <div className="mt-4 p-4 bg-background dark:bg-background-dark/50 rounded-md border border-border/30 dark:border-border-dark/30">
          <h3 className="text-md font-medium text-text-primary dark:text-text-primary-dark mb-2">
            Selected Time Range
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {timezones.map(timezone => {
              // Convert selected range start to the timezone's local time
              const localStartHour = date
                .set({ hour: selectedTimeRange.start })
                .setZone(timezone.identifier)
                .hour;
                
              // Convert selected range end to the timezone's local time
              const localEndHour = date
                .set({ hour: selectedTimeRange.end + 1 }) // +1 because end time is inclusive
                .setZone(timezone.identifier)
                .hour - 1; // -1 to make it inclusive again
              
              const startTime = timeFormat === '12h'
                ? localStartHour === 0 ? '12a' : localStartHour > 12 ? `${localStartHour - 12}p` : localStartHour === 12 ? '12p' : `${localStartHour}a`
                : `${localStartHour.toString().padStart(2, '0')}:00`;
              
              const endTime = timeFormat === '12h'
                ? localEndHour === 0 ? '12a' : localEndHour > 12 ? `${localEndHour - 12}p` : localEndHour === 12 ? '12p' : `${localEndHour}a`
                : `${(localEndHour + 1).toString().padStart(2, '0')}:00`;
              
              return (
                <div key={`selection-${timezone.identifier}`} className="text-sm">
                  <span className="font-medium text-text-primary dark:text-text-primary-dark">{timezone.city}: </span>
                  <span className="text-text-secondary dark:text-text-secondary-dark">
                    {startTime} - {endTime}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Suggested Meeting Time */}
      {suggestedMeetingTimes.length > 0 && timezones.length > 1 && (
        <div className="mt-4 p-4 bg-primary/10 dark:bg-primary-light/10 rounded-md border border-primary/30 dark:border-primary-light/30">
          <h3 className="text-md font-medium text-primary dark:text-primary-light mb-2 flex items-center">
            <svg className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Suggested Meeting {suggestedMeetingTimes.length > 1 ? 'Times' : 'Time'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {timezones.map(timezone => {
              // Get the equivalent hour in this timezone using date conversion
              const equivalentHour = date
                .set({ hour: bestMeetingTime || 0 }) // Use the base date with the best hour
                .setZone(timezone.identifier) // Convert to the target timezone
                .hour;
                
              const formattedTime = timeFormat === '12h'
                ? DateTime.fromObject({ hour: equivalentHour }).toFormat('h:mm a')
                : `${equivalentHour.toString().padStart(2, '0')}:00`;
              
              return (
                <div key={`suggested-time-${timezone.identifier}`} className="flex items-start">
                  <span className="font-medium text-primary dark:text-primary-light mr-1">{timezone.city}:</span>
                  <span className="text-text-primary dark:text-text-primary-dark">{formattedTime}</span>
                </div>
              );
            })}
          </div>
          {suggestedMeetingTimes.length > 1 && (
            <div className="mt-3 text-xs text-text-secondary dark:text-text-secondary-dark">
              <div className="font-medium mb-1">Alternative times with good overlap:</div>
              <div className="flex flex-wrap gap-2">
                {suggestedMeetingTimes.slice(1).map(hour => {
                  const baseTime = date.set({ hour });
                  return (
                    <div key={`alt-time-${hour}`} className="bg-primary/5 dark:bg-primary-light/5 px-2 py-1 rounded">
                      {timeFormat === '12h' 
                        ? baseTime.toFormat('h:mm a') 
                        : baseTime.toFormat('HH:mm')} UTC
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-3">
            This suggestion is based on the maximum overlap of working hours across all selected timezones.
          </p>
        </div>
      )}
      
      {/* Meeting creation form */}
      {showMeetingForm && (newMeetingDraft || isEditingMeeting) && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50">
          <div className="bg-card dark:bg-card-dark p-6 rounded-lg shadow-lg w-96 border border-border dark:border-border-dark">
            <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark mb-4">
              {isEditingMeeting ? 'Edit Meeting' : 'Create New Meeting'}
            </h3>
            
            <div className="mb-4">
              <label htmlFor="meeting-title" className="block text-sm font-medium text-text-secondary dark:text-text-secondary-dark mb-1">
                Meeting Title
              </label>
              <input
                id="meeting-title"
                type="text"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder="Enter meeting title"
                className="w-full px-3 py-2 border border-border dark:border-border-dark rounded-md bg-background dark:bg-background-dark text-text-primary dark:text-text-primary-dark focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-primary-light"
                autoFocus
              />
            </div>
            
            <div className="mb-4">
              <div className="text-sm text-text-secondary dark:text-text-secondary-dark mb-2">
                Time Range
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {timezones.map(timezone => {
                  // Get the start and end hours based on whether we're editing or creating
                  const startHour = isEditingMeeting && selectedMeeting 
                    ? selectedMeeting.startHour 
                    : newMeetingDraft?.startHour || 0;
                    
                  const endHour = isEditingMeeting && selectedMeeting 
                    ? selectedMeeting.endHour 
                    : newMeetingDraft?.endHour || 0;
                  
                  // Convert to the timezone's local time
                  const localStartHour = date
                    .set({ hour: startHour })
                    .setZone(timezone.identifier)
                    .hour;
                    
                  const localEndHour = date
                    .set({ hour: endHour })
                    .setZone(timezone.identifier)
                    .hour;
                  
                  const startTime = timeFormat === '12h'
                    ? localStartHour === 0 ? '12a' : localStartHour > 12 ? `${localStartHour - 12}p` : localStartHour === 12 ? '12p' : `${localStartHour}a`
                    : `${localStartHour.toString().padStart(2, '0')}:00`;
                  
                  const endTime = timeFormat === '12h'
                    ? localEndHour === 0 ? '12a' : localEndHour > 12 ? `${localEndHour - 12}p` : localEndHour === 12 ? '12p' : `${localEndHour}a`
                    : `${(localEndHour + 1).toString().padStart(2, '0')}:00`;
                  
                  return (
                    <div key={`form-time-${timezone.identifier}`} className="text-sm">
                      <span className="font-medium text-text-primary dark:text-text-primary-dark">{timezone.city}: </span>
                      <span className="text-text-secondary dark:text-text-secondary-dark">
                        {startTime} - {endTime}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={isEditingMeeting ? () => {
                  setSelectedMeeting(null);
                  setMeetingTitle('');
                  setIsEditingMeeting(false);
                  setShowMeetingForm(false);
                } : cancelMeetingCreation}
                className="px-3 py-2 border border-border dark:border-border-dark rounded-md text-text-secondary dark:text-text-secondary-dark hover:bg-background dark:hover:bg-background-dark transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={isEditingMeeting ? updateMeeting : createMeeting}
                className="px-3 py-2 bg-primary dark:bg-primary-light text-white rounded-md hover:bg-primary/90 dark:hover:bg-primary-light/90 transition-colors"
              >
                {isEditingMeeting ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Meeting details view */}
      {showMeetingDetails && selectedMeeting && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50">
          <div className="bg-card dark:bg-card-dark p-6 rounded-lg shadow-lg w-96 border border-border dark:border-border-dark">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">
                Meeting Details
              </h3>
              <button 
                onClick={() => setShowMeetingDetails(false)}
                className="text-text-secondary dark:text-text-secondary-dark hover:text-text-primary dark:hover:text-text-primary-dark"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
            
            <div className="mb-4">
              <h4 className="text-md font-semibold text-text-primary dark:text-text-primary-dark">
                {selectedMeeting.title}
              </h4>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
                {date.toFormat('EEEE, MMMM d, yyyy')}
              </p>
            </div>
            
            <div className="mb-6">
              <div className="text-sm text-text-secondary dark:text-text-secondary-dark mb-2">
                Meeting Times
              </div>
              <div className="grid grid-cols-2 gap-4">
                {timezones.map(timezone => {
                  const localStartHour = date
                    .set({ hour: selectedMeeting.startHour })
                    .setZone(timezone.identifier)
                    .hour;
                    
                  const localEndHour = date
                    .set({ hour: selectedMeeting.endHour })
                    .setZone(timezone.identifier)
                    .hour;
                  
                  const startTime = timeFormat === '12h'
                    ? localStartHour === 0 ? '12a' : localStartHour > 12 ? `${localStartHour - 12}p` : localStartHour === 12 ? '12p' : `${localStartHour}a`
                    : `${localStartHour.toString().padStart(2, '0')}:00`;
                  
                  const endTime = timeFormat === '12h'
                    ? localEndHour === 0 ? '12a' : localEndHour > 12 ? `${localEndHour - 12}p` : localEndHour === 12 ? '12p' : `${localEndHour}a`
                    : `${(localEndHour + 1).toString().padStart(2, '0')}:00`;
                  
                  return (
                    <div key={`details-time-${timezone.identifier}`} className="text-sm">
                      <span className="font-medium text-text-primary dark:text-text-primary-dark">{timezone.city}: </span>
                      <span className="text-text-secondary dark:text-text-secondary-dark">
                        {startTime} - {endTime}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  if (selectedMeeting && selectedMeeting.id) {
                    const meetingId = selectedMeeting.id;
                    
                    // Close the modal first to avoid any state issues
                    setShowMeetingDetails(false);
                    setSelectedMeeting(null);
                    
                    // Then delete the meeting after the modal is closed
                    setTimeout(() => {
                      deleteMeeting(meetingId);
                    }, 10);
                  } else {
                    console.error('Cannot delete: No meeting selected or invalid meeting ID');
                    setShowMeetingDetails(false);
                    setSelectedMeeting(null);
                  }
                }}
                className="px-3 py-2 border border-error dark:border-error-dark text-error dark:text-error-dark rounded-md hover:bg-error/5 dark:hover:bg-error-dark/10 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => {
                  if (selectedMeeting) {
                    startEditingMeeting(selectedMeeting);
                  }
                }}
                className="px-3 py-2 bg-primary dark:bg-primary-light text-white rounded-md hover:bg-primary/90 dark:hover:bg-primary-light/90 transition-colors"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Alert Modal */}
      {showAlert && (
        <Alert
          message={alertMessage}
          type={alertType}
          onClose={() => setShowAlert(false)}
        />
      )}
      
      {/* Clear All Meetings Confirmation */}
      {showClearAllConfirm && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50">
          <div className="bg-card dark:bg-card-dark p-6 rounded-lg shadow-lg max-w-md w-full border border-border dark:border-border-dark">
            <h3 className="text-lg font-medium text-text-primary dark:text-text-primary-dark mb-2">
              Clear All Meetings
            </h3>
            <p className="mb-6 text-text-secondary dark:text-text-secondary-dark">
              Are you sure you want to clear all meetings? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowClearAllConfirm(false)}
                className="px-3 py-2 border border-border dark:border-border-dark rounded-md text-text-secondary dark:text-text-secondary-dark hover:bg-background dark:hover:bg-background-dark transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={clearAllMeetings}
                className="px-3 py-2 bg-error dark:bg-error-dark text-white rounded-md hover:bg-error/90 dark:hover:bg-error-dark/90 transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimezoneTimeline;
