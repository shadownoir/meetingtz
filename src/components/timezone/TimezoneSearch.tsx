import React, { useState, useEffect, useRef } from 'react';
import { DateTime } from 'luxon';
import { TimezoneData, ALL_TIMEZONES, POPULAR_TIMEZONES_DATA } from '../../data/timezones';

// Define the timezone data structure
interface Timezone {
  name: string;
  city: string;
  country: string;
  offset: string;
  identifier: string;
}

interface TimezoneSearchProps {
  onSelect: (timezone: TimezoneData) => void;
}

const TimezoneSearch: React.FC<TimezoneSearchProps> = ({ onSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TimezoneData[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Filter timezones based on search query
  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }

    const searchTerms = query.toLowerCase().split(' ').filter(Boolean);
    
    // Score and filter timezones
    const scoredResults = ALL_TIMEZONES
      .map(tz => {
        // Calculate a score based on matches in different fields
        let score = 0;
        
        const cityMatch = searchTerms.every(term => 
          tz.city.toLowerCase().includes(term)
        );
        
        const countryMatch = searchTerms.every(term => 
          tz.country.toLowerCase().includes(term)
        );
        
        const nameMatch = searchTerms.every(term => 
          tz.name.toLowerCase().includes(term)
        );
        
        const offsetMatch = searchTerms.every(term => 
          tz.offset.toLowerCase().includes(term)
        );
        
        // Prioritize exact city matches
        if (cityMatch) score += 10;
        
        // Country matches are good too
        if (countryMatch) score += 5;
        
        // Name matches (like "Eastern Time")
        if (nameMatch) score += 8;
        
        // Offset matches (like UTC+5)
        if (offsetMatch) score += 3;
        
        // Popular timezones get a boost
        if (POPULAR_TIMEZONES_DATA.some(popularTz => popularTz.identifier === tz.identifier)) {
          score += 2;
        }
        
        return { timezone: tz, score };
      })
      .filter(item => item.score > 0) // Filter out non-matches
      .sort((a, b) => b.score - a.score) // Sort by score
      .slice(0, 10) // Limit to top 10 results
      .map(item => item.timezone); // Extract just the timezone objects
    
    setResults(scoredResults);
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

  const handleSelect = (timezone: TimezoneData) => {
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
                  {POPULAR_TIMEZONES_DATA.slice(0, 8).map((timezone, index) => (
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
          {POPULAR_TIMEZONES_DATA.slice(0, 6).map((timezone, index) => (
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
