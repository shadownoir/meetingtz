import React from 'react';
import { DateTime } from 'luxon';
import { useSettings } from '../../context/SettingsContext';

interface DatePickerProps {
  selectedDate: DateTime;
  onDateChange: (date: DateTime) => void;
  hideTitle?: boolean;
  noBorder?: boolean;
}

const DatePicker: React.FC<DatePickerProps> = ({ 
  selectedDate, 
  onDateChange,
  hideTitle = false,
  noBorder = false
}) => {
  const { isWeekendDay } = useSettings();
  
  // Format date for input field
  const formattedDate = selectedDate.toFormat('yyyy-MM-dd');
  
  // Handle input change
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = DateTime.fromISO(e.target.value);
    if (newDate.isValid) {
      onDateChange(newDate);
    }
  };
  
  // Move to previous day
  const handlePreviousDay = () => {
    onDateChange(selectedDate.minus({ days: 1 }));
  };
  
  // Move to next day
  const handleNextDay = () => {
    onDateChange(selectedDate.plus({ days: 1 }));
  };
  
  // Move to today
  const handleToday = () => {
    onDateChange(DateTime.now());
  };
  
  // Get day of week display
  const dayOfWeek = selectedDate.toFormat('EEEE');
  const dayNumber = selectedDate.weekday % 7; // Convert to 0-based (0 = Sunday, 6 = Saturday) to match settings format
  const isWeekend = isWeekendDay(dayNumber);
  
  const containerClasses = `${noBorder ? '' : 'bg-card dark:bg-card-dark p-6 rounded-card shadow-card border border-border/30 dark:border-border-dark'}`;
  
  return (
    <div className={containerClasses}>
      {!hideTitle && (
        <h2 className="text-xl font-display font-semibold tracking-tight text-text-primary dark:text-text-primary-dark mb-5">Date Selection</h2>
      )}
      
      <div className="flex flex-col md:flex-row md:items-center mb-5 bg-background dark:bg-background-dark/50 rounded-md p-3 border border-border/20 dark:border-border-dark/20">
        {!hideTitle && (
        <div className="flex-1 mb-4 md:mb-0">
          <p className="text-lg font-display font-medium text-text-primary dark:text-text-primary-dark">
            {selectedDate.toFormat('MMMM d, yyyy')}
            <span className={`ml-2 text-sm ${isWeekend ? 'text-warning dark:text-warning-dark' : 'text-text-secondary dark:text-text-secondary-dark'}`}>
              ({dayOfWeek})
            </span>
          </p>
        </div>
        )}
        
        <div className="flex justify-center w-full space-x-2 items-center">
          <button 
            onClick={handlePreviousDay}
            className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light hover:bg-primary/5 dark:hover:bg-primary/10 rounded-full transition-colors duration-150"
            aria-label="Previous day"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
          
          <div className="relative flex-grow max-w-[170px]">
            <input 
              type="date" 
              className="w-full py-1.5 px-3 border border-border dark:border-border-dark rounded focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light transition-all duration-150 bg-white dark:bg-background-dark text-text-primary dark:text-text-primary-dark dark:[color-scheme:dark]"
              value={formattedDate}
              onChange={handleDateChange}
              aria-label="Select date"
            />
          </div>
          
          <button 
            onClick={handleNextDay}
            className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light hover:bg-primary/5 dark:hover:bg-primary/10 rounded-full transition-colors duration-150"
            aria-label="Next day"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
      
      <div className="flex justify-center items-center">
        <div className="flex space-x-6">
          <button 
            onClick={handleToday}
            className="flex items-center px-2 py-1 rounded transition-colors duration-150"
          >
            <span className="bg-primary text-white dark:bg-primary-light dark:text-background-dark px-1.5 py-1.5 rounded mr-2 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
            </span>
            <span className="text-sm text-primary dark:text-primary-light">Today</span>
          </button>
          
          <button 
            onClick={() => onDateChange(DateTime.now().plus({ days: 1 }))}
            className="text-sm text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-background-dark/80 px-2.5 py-1 rounded transition-colors duration-150"
          >
            Tomorrow
          </button>
          
          <button 
            onClick={() => onDateChange(DateTime.now().plus({ weeks: 1 }))}
            className="text-sm text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-background-dark/80 px-2.5 py-1 rounded transition-colors duration-150"
          >
            Next Week
          </button>
        </div>
      </div>
    </div>
  );
};

export default DatePicker;
