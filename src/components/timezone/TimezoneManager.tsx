import React, { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import TimezoneSearch from './TimezoneSearch';
import TimezoneCard from './TimezoneCard';
import TimezoneTimeline from './TimezoneTimeline';
import DatePicker from './DatePicker';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { timezoneApi, Timezone, TimezoneConfig } from '../../services/api';

const TimezoneManager: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [selectedDate, setSelectedDate] = useState(DateTime.now());
  const [selectedTimezones, setSelectedTimezones] = useState<Timezone[]>([]);
  const [savedConfigs, setSavedConfigs] = useState<TimezoneConfig[]>([]);
  const [configName, setConfigName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  
  // Get the time format from settings
  const timeFormat = settings?.timeFormat || '24h';
  
  // Get default working hours from settings
  const defaultWorkingHoursStart = settings?.defaultStartTime || '09:00';
  const defaultWorkingHoursEnd = settings?.defaultEndTime || '17:00';
  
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
  
  // Load user's saved configurations on component mount
  useEffect(() => {
    const fetchSavedConfigs = async () => {
      try {
        setIsLoading(true);
        const response = await timezoneApi.getConfigurations();
        setSavedConfigs(response.timezoneConfigs || []);
        
        // If there's a default configuration, load it automatically
        const defaultConfig = response.timezoneConfigs?.find(config => config.isDefault);
        if (defaultConfig) {
          setSelectedTimezones(defaultConfig.timezones);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching saved configurations:', error);
        setSaveMessage({
          text: 'Failed to load your saved configurations',
          type: 'error'
        });
        setIsLoading(false);
      }
    };
    
    fetchSavedConfigs();
  }, []);
  
  // Add a new timezone to the selected list
  const handleAddTimezone = (timezone: Timezone) => {
    if (selectedTimezones.some(tz => tz.identifier === timezone.identifier)) {
      setSaveMessage({
        text: 'This timezone is already in your list',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    
    // Apply user's default working hours to new timezones
    const newTimezone: Timezone = {
      ...timezone,
      workingHoursStart: defaultWorkingHoursStart, // Use default from settings
      workingHoursEnd: defaultWorkingHoursEnd, // Use default from settings
      color: colorPalette[selectedTimezones.length % colorPalette.length]
    };
    
    setSelectedTimezones([...selectedTimezones, newTimezone]);
  };
  
  // Remove a timezone from the selected list
  const handleRemoveTimezone = (identifier: string) => {
    setSelectedTimezones(selectedTimezones.filter(tz => tz.identifier !== identifier));
  };
  
  // Update working hours for a timezone
  const handleWorkingHoursChange = (identifier: string, start: string, end: string) => {
    setSelectedTimezones(selectedTimezones.map(tz => {
      if (tz.identifier === identifier) {
        return {
          ...tz,
          workingHoursStart: start,
          workingHoursEnd: end
        };
      }
      return tz;
    }));
  };
  
  const handleSaveConfig = async () => {
    if (!configName.trim()) {
      setSaveMessage({
        text: 'Please enter a name for this configuration',
        type: 'error'
      });
      return;
    }
    
    if (selectedTimezones.length === 0) {
      setSaveMessage({
        text: 'Please add at least one timezone',
        type: 'error'
      });
      return;
    }
    
    // Check membership limits on frontend as well
    if (!isPro && savedConfigs.length >= 3) {
      setSaveMessage({
        text: 'Basic plan is limited to 3 saved configurations. Please upgrade to Pro.',
        type: 'error'
      });
      return;
    }
    
    setIsSaving(true);
    
    try {
      const newConfig: Omit<TimezoneConfig, '_id' | 'user' | 'createdAt' | 'updatedAt'> = {
        name: configName,
        timezones: selectedTimezones,
        isDefault: savedConfigs.length === 0 // Make default if it's the first one
      };
      
      const response = await timezoneApi.createConfiguration(newConfig);
      
      setSavedConfigs([...savedConfigs, response.timezoneConfig]);
      setConfigName('');
      setIsSaving(false);
      setSaveMessage({
        text: 'Configuration saved successfully',
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error saving configuration:', error);
      setIsSaving(false);
      setSaveMessage({
        text: error instanceof Error ? error.message : 'Failed to save configuration',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };
  
  const handleLoadConfig = async (configId: string) => {
    try {
      const response = await timezoneApi.getConfiguration(configId);
      setSelectedTimezones(response.timezoneConfig.timezones);
      setSaveMessage({
        text: `Loaded configuration: ${response.timezoneConfig.name}`,
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error loading configuration:', error);
      setSaveMessage({
        text: 'Failed to load configuration',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };
  
  const handleDeleteConfig = async (configId: string) => {
    if (!window.confirm('Are you sure you want to delete this configuration?')) {
      return;
    }
    
    try {
      await timezoneApi.deleteConfiguration(configId);
      setSavedConfigs(savedConfigs.filter(config => config._id !== configId));
      setSaveMessage({
        text: 'Configuration deleted successfully',
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error deleting configuration:', error);
      setSaveMessage({
        text: 'Failed to delete configuration',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };
  
  const isPro = user?.membershipPlan === 'pro';
  const canSaveMore = isPro || savedConfigs.length < 3;
  
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-text-primary dark:text-text-primary-dark">Timezone Manager</h2>
      
      {/* Timezone Search */}
      <div className="mb-6">
        <TimezoneSearch onSelect={handleAddTimezone} />
      </div>
      
      {/* Date Selector */}
      <div className="mb-6">
        <DatePicker 
          selectedDate={selectedDate} 
          onDateChange={setSelectedDate} 
        />
      </div>
      
      {/* Selected Timezones */}
      {selectedTimezones.length > 0 ? (
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-3 text-text-primary dark:text-text-primary-dark">Selected Timezones</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedTimezones.map((tz, index) => (
              <TimezoneCard
                key={tz.identifier}
                timezone={tz}
                onRemove={() => handleRemoveTimezone(tz.identifier)}
                onWorkingHoursChange={(start, end) => handleWorkingHoursChange(tz.identifier, start, end)}
                workingHoursStart={tz.workingHoursStart}
                workingHoursEnd={tz.workingHoursEnd}
                color={colorPalette[index % colorPalette.length]}
                timeFormat={timeFormat}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-background/80 dark:bg-background-dark/30 border border-border dark:border-border-dark rounded-lg p-6 mb-6 text-center">
          <p className="text-text-secondary dark:text-text-secondary-dark">No timezones selected. Use the search box above to add timezones.</p>
        </div>
      )}
      
      {/* Timeline View */}
      {selectedTimezones.length > 0 && (
        <div className="mb-6">
          <TimezoneTimeline 
            timezones={selectedTimezones.map((tz, index) => ({
              ...tz,
              color: colorPalette[index % colorPalette.length]
            }))} 
            date={selectedDate}
          />
        </div>
      )}
      
      {/* Save Configuration */}
      <div className="bg-card dark:bg-card-dark p-6 rounded-lg shadow-md mb-6 border border-border/30 dark:border-border-dark">
        <h2 className="text-xl font-semibold mb-4 text-text-primary dark:text-text-primary-dark">Save Configuration</h2>
        
        {saveMessage && (
          <div className={`mb-4 p-3 rounded ${
            saveMessage.type === 'success' ? 'bg-success/10 text-success dark:text-success-dark' : 'bg-error/10 text-error dark:text-error-dark'
          }`}>
            {saveMessage.text}
          </div>
        )}
        
        {!canSaveMore && !isPro && (
          <div className="mb-4 p-3 bg-warning/10 dark:bg-warning-dark/10 text-warning dark:text-warning-dark rounded border border-warning/20 dark:border-warning-dark/20">
            <p>You've reached the limit of 3 saved configurations on the Basic plan.</p>
            <p className="mt-1">Upgrade to Pro for unlimited configurations and more features.</p>
            <button className="mt-2 bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white px-3 py-1 rounded transition-colors">
              Upgrade to Pro
            </button>
          </div>
        )}
        
        <div className="flex space-x-2">
          <input 
            type="text"
            className="flex-1 p-2 border border-border dark:border-border-dark rounded-md bg-background dark:bg-background-dark/70 text-text-primary dark:text-text-primary-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light"
            placeholder="Configuration name"
            value={configName}
            onChange={(e) => setConfigName(e.target.value)}
            disabled={!canSaveMore || isSaving}
          />
          <button 
            className="bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white px-4 py-2 rounded transition-colors disabled:bg-text-secondary/30 dark:disabled:bg-text-secondary-dark/30 disabled:text-text-secondary/50 dark:disabled:text-text-secondary-dark/50"
            onClick={handleSaveConfig}
            disabled={isSaving || !canSaveMore}
          >
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
        
        {/* Saved configurations list */}
        <div className="mt-6">
          <h3 className="font-medium mb-3 text-text-primary dark:text-text-primary-dark">Your Saved Configurations {savedConfigs.length > 0 && `(${savedConfigs.length}${!isPro ? '/3' : ''})`}</h3>
          
          {isLoading ? (
            <div className="text-center py-4">
              <p className="text-text-secondary dark:text-text-secondary-dark">Loading saved configurations...</p>
            </div>
          ) : savedConfigs.length > 0 ? (
            <ul className="space-y-2">
              {savedConfigs.map(config => (
                <li key={config._id} className="flex justify-between items-center p-3 bg-background/80 dark:bg-background-dark/30 rounded border border-border dark:border-border-dark">
                  <div>
                    <span className="font-medium text-text-primary dark:text-text-primary-dark">{config.name}</span>
                    {config.isDefault && (
                      <span className="ml-2 bg-success/10 dark:bg-success-dark/10 text-success dark:text-success-dark text-xs px-1.5 py-0.5 rounded">Default</span>
                    )}
                    <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                      {config.timezones.length} timezone{config.timezones.length !== 1 ? 's' : ''} • 
                      Last updated: {new Date(config.updatedAt || '').toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <button 
                      className="text-primary dark:text-primary-light text-sm hover:underline mr-4"
                      onClick={() => handleLoadConfig(config._id as string)}
                    >
                      Load
                    </button>
                    <button 
                      className="text-error dark:text-error-dark text-sm hover:underline"
                      onClick={() => handleDeleteConfig(config._id as string)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-4 bg-background/80 dark:bg-background-dark/30 rounded border border-border dark:border-border-dark">
              <p className="text-text-secondary dark:text-text-secondary-dark">No saved configurations yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimezoneManager;
