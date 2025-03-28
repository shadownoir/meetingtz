import React, { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import TimezoneSearch from './TimezoneSearch';
import TimezoneCard from './TimezoneCard';
import TimezoneTimeline from './TimezoneTimeline';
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
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching saved configurations:', error);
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
  
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = DateTime.fromISO(e.target.value);
    setSelectedDate(newDate);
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
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Timezone Selection</h2>
        
        <TimezoneSearch onSelect={handleAddTimezone} />
        
        {saveMessage && (
          <div className={`mt-4 p-3 rounded ${saveMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {saveMessage.text}
          </div>
        )}
      </div>
      
      {selectedTimezones.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedTimezones.map(timezone => (
              <TimezoneCard 
                key={timezone.identifier}
                timezone={timezone}
                onRemove={handleRemoveTimezone}
                onWorkingHoursChange={handleWorkingHoursChange}
              />
            ))}
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Date Selection</h2>
              <input 
                type="date" 
                className="input-field py-1"
                value={selectedDate.toFormat('yyyy-MM-dd')}
                onChange={handleDateChange}
              />
            </div>
          </div>
          
          <TimezoneTimeline timezones={selectedTimezones} date={selectedDate} />
          
          {/* Save Configuration Section */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Save Configuration</h2>
            
            {!canSaveMore && !isPro && (
              <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded">
                You've reached the limit of 3 saved configurations on the Basic plan.
                <button className="ml-2 text-primary font-medium hover:underline">
                  Upgrade to Pro
                </button>
              </div>
            )}
            
            <div className="flex space-x-2">
              <input 
                type="text"
                className="input-field flex-1"
                placeholder="Configuration name"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                disabled={!canSaveMore}
              />
              <button 
                className="btn btn-primary"
                onClick={handleSaveConfig}
                disabled={isSaving || !canSaveMore}
              >
                {isSaving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
            
            {isLoading ? (
              <div className="mt-4 text-center py-4">
                <p className="text-gray-500">Loading saved configurations...</p>
              </div>
            ) : savedConfigs.length > 0 ? (
              <div className="mt-4">
                <h3 className="font-medium mb-2">Saved Configurations</h3>
                <ul className="space-y-2">
                  {savedConfigs.map(config => (
                    <li key={config._id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="font-medium">{config.name}</span>
                      <div>
                        <button 
                          className="text-primary text-sm hover:underline mr-3"
                          onClick={() => handleLoadConfig(config._id as string)}
                        >
                          Load
                        </button>
                        <button 
                          className="text-gray-500 text-sm hover:text-red-500"
                          onClick={() => handleDeleteConfig(config._id as string)}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-4 text-center py-4 bg-gray-50 rounded">
                <p className="text-gray-500">No saved configurations yet</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default TimezoneManager;
