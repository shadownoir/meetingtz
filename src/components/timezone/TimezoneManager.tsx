import React, { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import TimezoneSearch from './TimezoneSearch';
import TimezoneCard from './TimezoneCard';
import TimezoneTimeline from './TimezoneTimeline';
import DatePicker from './DatePicker';
import { useAuth } from '../../context/AuthContext';
import { timezoneApi, Timezone, TimezoneConfig } from '../../services/api';

const TimezoneManager: React.FC = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(DateTime.now());
  const [selectedTimezones, setSelectedTimezones] = useState<Timezone[]>([]);
  const [savedConfigs, setSavedConfigs] = useState<TimezoneConfig[]>([]);
  const [configName, setConfigName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  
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
  
  const handleAddTimezone = (timezone: Timezone) => {
    // Check if already added
    if (selectedTimezones.some(tz => tz.identifier === timezone.identifier)) {
      setSaveMessage({
        text: 'This timezone is already added',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    
    // Add default working hours and a color
    const tzWithDefaults: Timezone = {
      ...timezone,
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00',
      color: colorPalette[selectedTimezones.length % colorPalette.length]
    };
    
    setSelectedTimezones([...selectedTimezones, tzWithDefaults]);
  };
  
  const handleRemoveTimezone = (identifier: string) => {
    setSelectedTimezones(selectedTimezones.filter(tz => tz.identifier !== identifier));
  };
  
  const handleWorkingHoursChange = (identifier: string, start: string, end: string) => {
    setSelectedTimezones(selectedTimezones.map(tz => 
      tz.identifier === identifier 
        ? { ...tz, workingHoursStart: start, workingHoursEnd: end } 
        : tz
    ));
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
      <h2 className="text-2xl font-bold mb-4">Timezone Manager</h2>
      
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
          <h3 className="text-xl font-semibold mb-3">Selected Timezones</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedTimezones.map((timezone, index) => (
              <TimezoneCard
                key={timezone.identifier}
                timezone={timezone}
                onRemove={() => handleRemoveTimezone(timezone.identifier)}
                onWorkingHoursChange={(start, end) => handleWorkingHoursChange(timezone.identifier, start, end)}
                workingHoursStart={timezone.workingHoursStart}
                workingHoursEnd={timezone.workingHoursEnd}
                color={colorPalette[index % colorPalette.length]}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6 text-center">
          <p className="text-gray-600">No timezones selected. Use the search box above to add timezones.</p>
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
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">Save Configuration</h2>
        
        {saveMessage && (
          <div className={`mb-4 p-3 rounded ${
            saveMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {saveMessage.text}
          </div>
        )}
        
        {!canSaveMore && !isPro && (
          <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded">
            <p>You've reached the limit of 3 saved configurations on the Basic plan.</p>
            <p className="mt-1">Upgrade to Pro for unlimited configurations and more features.</p>
            <button className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded transition-colors">
              Upgrade to Pro
            </button>
          </div>
        )}
        
        <div className="flex space-x-2">
          <input 
            type="text"
            className="flex-1 p-2 border border-gray-300 rounded-md"
            placeholder="Configuration name"
            value={configName}
            onChange={(e) => setConfigName(e.target.value)}
            disabled={!canSaveMore || isSaving}
          />
          <button 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors disabled:bg-gray-400"
            onClick={handleSaveConfig}
            disabled={isSaving || !canSaveMore}
          >
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
        
        {/* Saved configurations list */}
        <div className="mt-6">
          <h3 className="font-medium mb-3">Your Saved Configurations {savedConfigs.length > 0 && `(${savedConfigs.length}${!isPro ? '/3' : ''})`}</h3>
          
          {isLoading ? (
            <div className="text-center py-4">
              <p className="text-gray-500">Loading saved configurations...</p>
            </div>
          ) : savedConfigs.length > 0 ? (
            <ul className="space-y-2">
              {savedConfigs.map(config => (
                <li key={config._id} className="flex justify-between items-center p-3 bg-gray-50 rounded border border-gray-200">
                  <div>
                    <span className="font-medium">{config.name}</span>
                    {config.isDefault && (
                      <span className="ml-2 bg-green-100 text-green-800 text-xs px-1.5 py-0.5 rounded">Default</span>
                    )}
                    <div className="text-xs text-gray-500 mt-1">
                      {config.timezones.length} timezone{config.timezones.length !== 1 ? 's' : ''} • 
                      Last updated: {new Date(config.updatedAt || '').toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <button 
                      className="text-blue-600 text-sm hover:underline mr-4"
                      onClick={() => handleLoadConfig(config._id as string)}
                    >
                      Load
                    </button>
                    <button 
                      className="text-red-600 text-sm hover:underline"
                      onClick={() => handleDeleteConfig(config._id as string)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-4 bg-gray-50 rounded border border-gray-200">
              <p className="text-gray-500">No saved configurations yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimezoneManager;
