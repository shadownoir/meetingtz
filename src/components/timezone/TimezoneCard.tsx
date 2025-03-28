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
}

const TimezoneCard: React.FC<TimezoneCardProps> = ({ 
  timezone, 
  onRemove, 
  onWorkingHoursChange 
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
      setCurrentTime(now.toFormat('HH:mm'));
      setCurrentDate(now.toFormat('EEEE, MMM d'));
    };
    
    // Update time immediately, then every minute
    updateTime();
    const interval = setInterval(updateTime, 60000);
    
    return () => clearInterval(interval);
  }, [timezone.identifier]);
  
  const handleWorkingHoursSubmit = () => {
    onWorkingHoursChange(timezone.identifier, workingHoursStart, workingHoursEnd);
    setIsEditing(false);
  };
  
  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-semibold text-lg">{timezone.city}, {timezone.country}</h3>
          <p className="text-gray-600 text-sm">{timezone.name} ({timezone.offset})</p>
        </div>
        <button 
          onClick={() => onRemove(timezone.identifier)}
          className="text-gray-400 hover:text-red-500"
          aria-label="Remove timezone"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      <div className="flex items-center justify-between mb-4">
        <div className="text-3xl font-mono">{currentTime}</div>
        <div className="text-sm text-gray-500">
          {currentDate}
        </div>
      </div>
      
      {!isEditing ? (
        <div className="flex justify-between items-center">
          <div className="text-sm">
            <span className="text-gray-500">Working hours: </span>
            <span>{workingHoursStart} - {workingHoursEnd}</span>
          </div>
          <button 
            onClick={() => setIsEditing(true)}
            className="text-primary text-sm hover:underline"
          >
            Edit
          </button>
        </div>
      ) : (
        <div className="mt-2">
          <div className="text-sm font-medium mb-1">Working Hours</div>
          <div className="flex space-x-2 mb-2">
            <div>
              <label htmlFor={`start-${timezone.identifier}`} className="sr-only">Start time</label>
              <input 
                id={`start-${timezone.identifier}`}
                type="time" 
                className="input-field py-1 px-2 text-sm" 
                value={workingHoursStart}
                onChange={(e) => setWorkingHoursStart(e.target.value)}
              />
            </div>
            <div className="flex items-center">-</div>
            <div>
              <label htmlFor={`end-${timezone.identifier}`} className="sr-only">End time</label>
              <input 
                id={`end-${timezone.identifier}`}
                type="time" 
                className="input-field py-1 px-2 text-sm" 
                value={workingHoursEnd}
                onChange={(e) => setWorkingHoursEnd(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button 
              onClick={() => setIsEditing(false)}
              className="text-sm px-2 py-1 text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
            <button 
              onClick={handleWorkingHoursSubmit}
              className="text-sm px-2 py-1 bg-primary text-white rounded hover:bg-blue-600"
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
