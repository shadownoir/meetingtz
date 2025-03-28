import React, { useState, useEffect, useRef } from 'react';
import { DateTime } from 'luxon';

// Define the timezone data structure
interface Timezone {
  name: string;
  city: string;
  country: string;
  offset: string;
  identifier: string;
}

// Sample popular timezones for quick selection
const POPULAR_TIMEZONES = [
  { name: 'Pacific Time', city: 'Los Angeles', country: 'USA', offset: 'UTC-8/UTC-7', identifier: 'America/Los_Angeles' },
  { name: 'Eastern Time', city: 'New York', country: 'USA', offset: 'UTC-5/UTC-4', identifier: 'America/New_York' },
  { name: 'Greenwich Mean Time', city: 'London', country: 'UK', offset: 'UTC+0/UTC+1', identifier: 'Europe/London' },
  { name: 'Central European Time', city: 'Paris', country: 'France', offset: 'UTC+1/UTC+2', identifier: 'Europe/Paris' },
  { name: 'Indian Standard Time', city: 'New Delhi', country: 'India', offset: 'UTC+5:30', identifier: 'Asia/Kolkata' },
  { name: 'Singapore Time', city: 'Singapore', country: 'Singapore', offset: 'UTC+8', identifier: 'Asia/Singapore' },
  { name: 'Japan Standard Time', city: 'Tokyo', country: 'Japan', offset: 'UTC+9', identifier: 'Asia/Tokyo' },
  { name: 'Australian Eastern Time', city: 'Sydney', country: 'Australia', offset: 'UTC+10/UTC+11', identifier: 'Australia/Sydney' }
];

// A more comprehensive list of timezones could be loaded from an API or a larger dataset

interface TimezoneSearchProps {
  onSelect: (timezone: Timezone) => void;
}

const TimezoneSearch: React.FC<TimezoneSearchProps> = ({ onSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Timezone[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Filter timezones based on search query
  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }

    const filtered = POPULAR_TIMEZONES.filter(tz => 
      tz.name.toLowerCase().includes(query.toLowerCase()) ||
      tz.city.toLowerCase().includes(query.toLowerCase()) ||
      tz.country.toLowerCase().includes(query.toLowerCase()) ||
      tz.offset.toLowerCase().includes(query.toLowerCase())
    );
    
    setResults(filtered);
  }, [query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (timezone: Timezone) => {
    onSelect(timezone);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div className="mb-4" ref={wrapperRef}>
      <label htmlFor="timezone-search" className="block text-sm font-medium mb-1">
        Add Timezone
      </label>
      <div className="relative">
        <input
          id="timezone-search"
          type="text"
          className="input-field"
          placeholder="Search by city, country, or timezone..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        
        {isOpen && (
          <div className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-lg max-h-60 overflow-auto">
            {results.length > 0 ? (
              <ul className="py-1">
                {results.map((timezone, index) => (
                  <li
                    key={index}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleSelect(timezone)}
                  >
                    <div className="font-medium">{timezone.city}, {timezone.country}</div>
                    <div className="text-sm text-gray-600 flex justify-between">
                      <span>{timezone.name}</span>
                      <span>{timezone.offset}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : query ? (
              <div className="px-4 py-2 text-sm text-gray-500">No timezones found</div>
            ) : (
              <div className="py-1">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500">POPULAR TIMEZONES</div>
                <ul>
                  {POPULAR_TIMEZONES.map((timezone, index) => (
                    <li
                      key={index}
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                      onClick={() => handleSelect(timezone)}
                    >
                      <div className="font-medium">{timezone.city}, {timezone.country}</div>
                      <div className="text-sm text-gray-600 flex justify-between">
                        <span>{timezone.name}</span>
                        <span>{timezone.offset}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="mt-4">
        <div className="text-sm font-medium mb-2">Quick Add</div>
        <div className="flex flex-wrap gap-2">
          {POPULAR_TIMEZONES.slice(0, 4).map((timezone, index) => (
            <button
              key={index}
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-sm"
              onClick={() => handleSelect(timezone)}
            >
              {timezone.city}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TimezoneSearch;
