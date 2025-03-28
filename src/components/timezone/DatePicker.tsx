import React from 'react';
import { DateTime } from 'luxon';

interface DatePickerProps {
  selectedDate: DateTime;
  onDateChange: (date: DateTime) => void;
}

const DatePicker: React.FC<DatePickerProps> = ({ selectedDate, onDateChange }) => {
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
  const isWeekend = dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday';
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Date Selection</h2>
      
      <div className="flex flex-col md:flex-row md:items-center mb-4">
        <div className="flex-1 mb-4 md:mb-0">
          <p className="text-lg font-medium">
            {selectedDate.toFormat('MMMM d, yyyy')}
            <span className={`ml-2 text-sm ${isWeekend ? 'text-red-500' : 'text-gray-500'}`}>
              ({dayOfWeek})
            </span>
          </p>
        </div>
        
        <div className="flex space-x-2 items-center">
          <button 
            onClick={handlePreviousDay}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded"
            aria-label="Previous day"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
          
          <input 
            type="date" 
            className="py-1 px-2 border border-gray-300 rounded"
            value={formattedDate}
            onChange={handleDateChange}
            aria-label="Select date"
          />
          
          <button 
            onClick={handleNextDay}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded"
            aria-label="Next day"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <div className="flex space-x-3">
          <button 
            onClick={handleToday}
            className="text-sm text-blue-600 hover:underline"
          >
            Today
          </button>
          
          <button 
            onClick={() => onDateChange(DateTime.now().plus({ days: 1 }))}
            className="text-sm text-blue-600 hover:underline"
          >
            Tomorrow
          </button>
          
          <button 
            onClick={() => onDateChange(DateTime.now().plus({ days: 7 }))}
            className="text-sm text-blue-600 hover:underline"
          >
            Next Week
          </button>
        </div>
        
        {isWeekend && (
          <div className="text-sm text-red-500">
            Note: This is a weekend day
          </div>
        )}
      </div>
    </div>
  );
};

export default DatePicker;
