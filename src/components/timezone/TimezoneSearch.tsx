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
    <div className="mb-6" ref={wrapperRef}>
      <label htmlFor="timezone-search" className="block text-sm font-medium text-text-primary dark:text-text-primary-dark mb-2">
        Add Timezone
      </label>
      <div className="relative">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-text-secondary dark:text-text-secondary-dark" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <input
            id="timezone-search"
            type="text"
            className="pl-10 w-full py-2.5 px-4 rounded-card border border-border dark:border-border-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light text-text-primary dark:text-text-primary-dark bg-background dark:bg-background-dark/70 transition-all duration-150"
            placeholder="Search by city, country, or timezone..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
          />
        </div>
        
        {isOpen && (
          <div className="absolute z-10 mt-1.5 w-full bg-card dark:bg-card-dark rounded-card shadow-dropdown max-h-64 overflow-auto border border-border/30 dark:border-border-dark/30 transform transition-opacity duration-150 opacity-100">
            {results.length > 0 ? (
              <ul className="py-1">
                {results.map((timezone, index) => (
                  <li
                    key={index}
                    className="px-4 py-2.5 hover:bg-background/80 dark:hover:bg-background-dark/30 cursor-pointer transition-colors duration-150"
                    onClick={() => handleSelect(timezone)}
                  >
                    <div className="font-medium text-text-primary dark:text-text-primary-dark">{timezone.city}, {timezone.country}</div>
                    <div className="text-sm text-text-secondary dark:text-text-secondary-dark flex justify-between items-center mt-1">
                      <span>{timezone.name}</span>
                      <span className="bg-background/80 dark:bg-background-dark/50 px-2 py-0.5 rounded-full text-xs font-medium">{timezone.offset}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : query ? (
              <div className="px-4 py-3 text-sm text-text-secondary dark:text-text-secondary-dark flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-text-secondary/70 dark:text-text-secondary-dark/70" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                No timezones found
              </div>
            ) : (
              <div className="py-1">
                <div className="px-4 py-2 text-xs font-medium text-text-secondary/80 dark:text-text-secondary-dark/80 uppercase tracking-wider bg-background/50 dark:bg-background-dark/30">Popular Timezones</div>
                <ul>
                  {POPULAR_TIMEZONES_DATA.slice(0, 8).map((timezone, index) => (
                    <li
                      key={index}
                      className="px-4 py-2.5 hover:bg-background/80 dark:hover:bg-background-dark/30 cursor-pointer transition-colors duration-150"
                      onClick={() => handleSelect(timezone)}
                    >
                      <div className="font-medium text-text-primary dark:text-text-primary-dark">{timezone.city}, {timezone.country}</div>
                      <div className="text-sm text-text-secondary dark:text-text-secondary-dark flex justify-between items-center mt-1">
                        <span>{timezone.name}</span>
                        <span className="bg-background/80 dark:bg-background-dark/50 px-2 py-0.5 rounded-full text-xs font-medium">{timezone.offset}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="mt-5">
        <div className="text-sm font-medium text-text-primary dark:text-text-primary-dark mb-2.5 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 text-secondary dark:text-primary-light" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Quick Add
        </div>
        <div className="flex flex-wrap gap-2">
          {/* 2 from US, 2 from Europe, 2 from Asia */}
          {[
            'America/New_York',
            'America/Los_Angeles',
            'Europe/London',
            'Europe/Berlin',
            'Asia/Tokyo',
            'Asia/Singapore'
          ].map((identifier) => {
            const timezone = POPULAR_TIMEZONES_DATA.find(tz => tz.identifier === identifier);
            if (!timezone) return null;
            return (
              <button
                key={identifier}
                className="px-3.5 py-1.5 bg-background dark:bg-background-dark/50 hover:bg-background-light dark:hover:bg-background-dark border border-border/50 dark:border-border-dark/50 hover:border-border dark:hover:border-border-dark rounded-card text-sm text-text-primary dark:text-text-primary-dark transition-all duration-150 hover:shadow-sm"
                onClick={() => handleSelect(timezone)}
              >
                <span className="flex items-center">
                  <span className="mr-1.5">{timezone.city}</span>
                  <span className="text-xs text-text-secondary/80 dark:text-text-secondary-dark/80">{timezone.offset}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TimezoneSearch;
