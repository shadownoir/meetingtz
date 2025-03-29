import React, { useEffect } from 'react';
import TimezoneManager from '../components/timezone/TimezoneManager';

const TimezonesPage: React.FC = () => {
  // Scroll to top when the component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Page header with background */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-12 rounded-lg mb-12 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white opacity-10 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-accent opacity-10 rounded-full"></div>
        
        {/* Header content */}
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">Timezone Manager</h1>
          <p className="text-white/90 max-w-3xl">Manage timezones, create meetings, and visualize overlapping working hours across different regions.</p>
        </div>
      </div>
      
      {/* Main content */}
      <div className="bg-card dark:bg-card-dark rounded-lg shadow-md p-6 border border-border/30 dark:border-border-dark">
        <TimezoneManager />
      </div>
    </div>
  );
};

export default TimezonesPage;
