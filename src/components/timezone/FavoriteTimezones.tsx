import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { timezoneApi, TimezoneConfig } from '../../services/api';
import { DateTime } from 'luxon';
import TimezoneTimeline from './TimezoneTimeline';
import EditConfigNameModal from './EditConfigNameModal';

const FavoriteTimezones: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [favoriteConfigs, setFavoriteConfigs] = useState<TimezoneConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(DateTime.now());
  const [activeConfigId, setActiveConfigId] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  
  // State for configuration editing
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [configToEdit, setConfigToEdit] = useState<TimezoneConfig | null>(null);
  
  const isPro = user?.membershipPlan === 'pro';
  
  // Colors for timezone cards
  const colorPalette = [
    '#DBEAFE', // Light blue
    '#E0F2FE', // Lighter blue
    '#DBEAFE', // Light blue
    '#D1FAE5', // Light green
    '#FEE2E2', // Light red
    '#FEF3C7', // Light yellow
    '#E0E7FF', // Light indigo
    '#F3E8FF'  // Light purple
  ];
  
  // Load user's favorite configurations on component mount
  useEffect(() => {
    const fetchFavoriteConfigs = async () => {
      try {
        setIsLoading(true);
        const response = await timezoneApi.getConfigurations();
        const allConfigs = response.timezoneConfigs || [];
        
        // Filter to only get default configs (favorites)
        const favorites = allConfigs.filter(config => config.isDefault);
        setFavoriteConfigs(favorites);
        
        // Set the first favorite as active if available
        if (favorites.length > 0 && !activeConfigId) {
          setActiveConfigId(favorites[0]._id as string);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching favorite configurations:', error);
        setIsLoading(false);
      }
    };
    
    fetchFavoriteConfigs();
  }, [activeConfigId]);
  
  // Handle opening the edit modal for a configuration
  const handleEditConfigName = (config: TimezoneConfig) => {
    setConfigToEdit(config);
    setEditModalOpen(true);
  };
  
  // Handle saving the edited configuration name
  const handleSaveConfigName = async (newName: string) => {
    if (!configToEdit) return;
    
    try {
      const configId = configToEdit._id as string;
      const updatedConfig: Partial<TimezoneConfig> = {
        name: newName
      };
      
      await timezoneApi.updateConfiguration(configId, updatedConfig);
      
      // Update local state
      setFavoriteConfigs(favoriteConfigs.map(c => 
        c._id === configId ? { ...c, name: newName } : c
      ));
      
      setSaveMessage({
        text: 'Configuration name updated',
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      
      // Close the modal
      setEditModalOpen(false);
      setConfigToEdit(null);
    } catch (error) {
      console.error('Error updating configuration name:', error);
      setSaveMessage({
        text: 'Failed to update configuration name',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };
  
  // Get the currently active configuration
  const activeConfig = favoriteConfigs.find(config => config._id === activeConfigId);
  
  // Handle date changes
  const handleDateChange = (date: DateTime) => {
    setSelectedDate(date);
  };
  
  // Move to previous day
  const handlePreviousDay = () => {
    setSelectedDate(selectedDate.minus({ days: 1 }));
  };
  
  // Move to next day
  const handleNextDay = () => {
    setSelectedDate(selectedDate.plus({ days: 1 }));
  };
  
  // Format date for display
  const formattedDate = selectedDate.toFormat('MMMM d, yyyy');
  const dayOfWeek = selectedDate.toFormat('EEEE');
  
  // Determine if the selected date is a weekend day
  const { isWeekendDay } = useSettings();
  const dayNumber = selectedDate.weekday % 7; // Convert to 0-based (0 = Sunday, 6 = Saturday)
  const isWeekend = isWeekendDay(dayNumber);
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-text-primary dark:text-text-primary-dark">Your Favorite Timezone Sets</h3>
        <button 
          onClick={() => window.location.hash = 'timezones'}
          className="px-4 py-2 bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white rounded-md transition-colors flex items-center"
          aria-label="Create or mark a favorite timezone set"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Create or Mark Favorite
        </button>
      </div>
      
      {saveMessage && (
        <div className={`mb-4 p-3 rounded ${
          saveMessage.type === 'success' ? 'bg-success/10 text-success dark:text-success-dark' : 'bg-error/10 text-error dark:text-error-dark'
        }`}>
          {saveMessage.text}
        </div>
      )}
      
      {isLoading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-12 bg-border/50 dark:bg-border-dark/50 rounded w-full"></div>
          <div className="h-64 bg-border/50 dark:bg-border-dark/50 rounded w-full"></div>
        </div>
      ) : favoriteConfigs.length === 0 ? (
        <div className="bg-background/80 dark:bg-background-dark/30 border border-border dark:border-border-dark rounded-lg p-6 text-center">
          <p className="text-text-secondary dark:text-text-secondary-dark mb-4">You don't have any favorite timezone sets yet</p>
          <p className="text-text-secondary dark:text-text-secondary-dark text-sm mb-4">Go to the Timezones tab to create new timezone configurations or mark existing ones as favorites.</p>
        </div>
      ) : (
        <div>
          {/* Favorites tabs */}
          {favoriteConfigs.length > 1 && (
            <div className="mb-6 border-b border-border dark:border-border-dark">
              <div className="flex overflow-x-auto space-x-4 pb-1">
                {favoriteConfigs.map(config => (
                  <button
                    key={config._id}
                    onClick={() => setActiveConfigId(config._id as string)}
                    className={`py-2 px-4 whitespace-nowrap transition-colors rounded-t-lg font-medium text-sm ${
                      activeConfigId === config._id
                        ? 'bg-background/50 dark:bg-background-dark/50 border-b-2 border-primary dark:border-primary-light text-primary dark:text-primary-light'
                        : 'text-text-secondary dark:text-text-secondary-dark hover:text-text-primary dark:hover:text-text-primary-dark'
                    }`}
                  >
                    {config.name}
                    <span className="ml-2 text-xs text-text-secondary dark:text-text-secondary-dark">
                      ({config.timezones.length})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Date selector */}
          <div className="mb-6 bg-card dark:bg-card-dark p-4 rounded-lg border border-border/30 dark:border-border-dark">
            <div className="flex flex-col md:flex-row md:items-center mb-3">
              <div className="flex-1 mb-4 md:mb-0">
                <p className="text-lg font-medium text-text-primary dark:text-text-primary-dark">
                  {formattedDate}
                  <span className={`ml-2 text-sm ${isWeekend ? 'text-warning dark:text-warning-dark' : 'text-text-secondary dark:text-text-secondary-dark'}`}>
                    ({dayOfWeek})
                  </span>
                </p>
              </div>
              
              <div className="flex space-x-2 items-center">
                <button 
                  onClick={handlePreviousDay}
                  className="p-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light hover:bg-primary/5 dark:hover:bg-primary/10 rounded-full transition-colors duration-150"
                  aria-label="Previous day"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                
                <button 
                  onClick={() => handleDateChange(DateTime.now())}
                  className="text-sm text-primary dark:text-primary-light hover:bg-primary/5 dark:hover:bg-primary/10 px-2.5 py-1 rounded transition-colors"
                >
                  Today
                </button>
                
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
          </div>
          
          {/* Active Configuration */}
          {activeConfig && (
            <div>
              <div className="mb-4 flex justify-between items-center">
                <h4 className="font-medium text-text-primary dark:text-text-primary-dark">
                  {activeConfig.name}
                  <span className="ml-2 text-sm text-text-secondary dark:text-text-secondary-dark">
                    ({activeConfig.timezones.length} timezones)
                  </span>
                </h4>
                
                <div className="flex items-center">
                  <button 
                    className="p-1.5 rounded-full mr-3 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light"
                    onClick={() => handleEditConfigName(activeConfig)}
                    title="Edit name"
                    aria-label="Edit configuration name"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </button>
                  
                  <button
                    onClick={() => window.location.hash = 'timezones'}
                    className="p-1.5 rounded-full text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light"
                    title="Manage in Timezone tab"
                    aria-label="Manage in Timezone tab"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                      <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
              
              {/* Timeline View */}
              <div>
                <TimezoneTimeline 
                  timezones={activeConfig.timezones.map((tz, index) => ({
                    ...tz,
                    color: colorPalette[index % colorPalette.length]
                  }))} 
                  date={selectedDate}
                />
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Edit Configuration Name Modal */}
      <EditConfigNameModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setConfigToEdit(null);
        }}
        onSave={handleSaveConfigName}
        currentName={configToEdit?.name || ''}
        configId={configToEdit?._id as string}
      />
    </div>
  );
};

export default FavoriteTimezones;
