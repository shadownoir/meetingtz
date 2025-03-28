import React, { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import TimezoneSearch from './TimezoneSearch';
import TimezoneCard from './TimezoneCard';
import TimezoneTimeline from './TimezoneTimeline';
import DatePicker from './DatePicker';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { timezoneApi, Timezone, TimezoneConfig } from '../../services/api';
import { meetingService } from '../../services/meetingService';
import EditConfigNameModal from './EditConfigNameModal';
import ConfirmationDialog from '../shared/ConfirmationDialog';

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
  // Add state for tracking meetings
  const [currentMeetings, setCurrentMeetings] = useState<any[]>([]);
  
  // State for configuration editing
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [configToEdit, setConfigToEdit] = useState<TimezoneConfig | null>(null);
  
  // State for the selected config to update
  const [selectedConfigToUpdate, setSelectedConfigToUpdate] = useState<string | null>(null);
  
  // State for confirmation dialogs
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [configToDelete, setConfigToDelete] = useState<string | null>(null);
  const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
  const [configToSave, setConfigToSave] = useState<string | null>(null);
  const [clearAllConfirmOpen, setClearAllConfirmOpen] = useState(false);
  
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
  
  // Format and validate time string (HH:MM)
  const formatTimeString = (timeStr: string): string => {
    // Check if time is in valid format
    const timeFormatRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeStr || !timeFormatRegex.test(timeStr)) {
      console.warn(`Invalid time format: ${timeStr}, using default`);
      return '09:00'; // Default fallback
    }
    
    // Ensure proper formatting with leading zeros
    const [hours, minutes] = timeStr.split(':').map(Number);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };
  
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
          setSelectedConfigToUpdate(defaultConfig._id as string);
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
    console.log(`TimezoneManager: Updating working hours for ${identifier}`);
    console.log(`TimezoneManager: - Start time: ${start}`);
    console.log(`TimezoneManager: - End time: ${end}`);
    
    // Ensure time strings are properly formatted
    const formattedStart = formatTimeString(start);
    const formattedEnd = formatTimeString(end);
    
    console.log(`TimezoneManager: Formatted values - Start: ${formattedStart}, End: ${formattedEnd}`);
    
    // Create a new array with the updated timezone to ensure proper state update
    const updatedTimezones = selectedTimezones.map(tz => {
      if (tz.identifier === identifier) {
        console.log(`TimezoneManager: Found timezone to update: ${tz.name} (${tz.identifier})`);
        console.log(`TimezoneManager: Current working hours: ${tz.workingHoursStart}-${tz.workingHoursEnd}`);
        console.log(`TimezoneManager: New working hours: ${formattedStart}-${formattedEnd}`);
        
        // Explicitly assign to make sure the right values go to the right fields
        const updatedTimezone = {
          ...tz,
          workingHoursStart: formattedStart, // Start time
          workingHoursEnd: formattedEnd      // End time
        };
        
        return updatedTimezone;
      }
      return tz;
    });
    
    // Update the state with the new array
    setSelectedTimezones(updatedTimezones);
    
    // If a config is selected for update, mark it as modified
    if (selectedConfigToUpdate) {
      console.log(`TimezoneManager: Marking config ${selectedConfigToUpdate} as modified`);
    }
  };
  
  // Callback to receive meetings from TimezoneTimeline
  const handleMeetingsChange = (meetings: any[]) => {
    setCurrentMeetings(meetings);
  };

  // Save a new configuration with the selected timezones
  const handleSaveConfig = async () => {
    if (!configName.trim()) {
      setSaveMessage({
        text: 'Please enter a name for your configuration',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    
    if (selectedTimezones.length === 0) {
      setSaveMessage({
        text: 'Please select at least one timezone',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    
    // Check if we already have a configuration with this name to avoid duplicates
    const duplicateName = savedConfigs.some(config => 
      config.name.toLowerCase() === configName.trim().toLowerCase()
    );
    
    if (duplicateName) {
      setSaveMessage({
        text: 'A configuration with this name already exists',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    
    try {
      setIsSaving(true);
      
      // Determine if this should be the default configuration
      const isDefault = savedConfigs.length === 0;
      
      // Prepare the configuration object
      const newConfig: Omit<TimezoneConfig, '_id' | 'user' | 'createdAt' | 'updatedAt'> = {
        name: configName.trim(),
        timezones: selectedTimezones,
        isDefault
      };
      
      // Save the configuration
      const response = await timezoneApi.createConfiguration(newConfig);
      
      // Get the newly created configuration ID
      const newConfigId = response.timezoneConfig._id;
      
      // Create copies of all meetings for the new configuration
      if (currentMeetings.length > 0) {
        // We'll create new meetings directly in the database for the new config
        const tailwindToHex = (colorClass: string): string => {
          // Map Tailwind colors to hex values
          const colorMap: Record<string, string> = {
            'bg-blue-500': '#3B82F6',
            'bg-green-500': '#10B981',
            'bg-purple-500': '#8B5CF6',
            'bg-rose-500': '#F43F5E',
            'bg-amber-500': '#F59E0B',
            'bg-cyan-500': '#06B6D4',
            'bg-emerald-500': '#10B981',
            'bg-indigo-500': '#6366F1',
          };
          
          return colorMap[colorClass] || '#3B82F6'; // Default to blue if not found
        };
        
        // Create new meetings for the new configuration
        for (const meeting of currentMeetings) {
          const startDateTime = meeting.date.set({ hour: meeting.startHour });
          const endDateTime = meeting.date.set({ hour: meeting.endHour });
          
          try {
            await meetingService.createMeeting({
              title: meeting.title,
              startDateTime: startDateTime.toISO(),
              endDateTime: endDateTime.toISO(),
              color: tailwindToHex(meeting.color),
              timezoneConfig: newConfigId // Use the new configuration ID
            });
          } catch (err) {
            console.error('Error copying meeting:', err);
          }
        }
      }
      
      // Update the local state
      setSavedConfigs([...savedConfigs, response.timezoneConfig]);
      setSelectedConfigToUpdate(newConfigId);
      
      // Clear the config name field
      setConfigName('');
      
      setSaveMessage({
        text: 'Configuration and meetings saved successfully',
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error saving configuration:', error);
      setSaveMessage({
        text: 'Failed to save configuration',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  // Update an existing configuration
  const handleUpdateConfig = async () => {
    if (!selectedConfigToUpdate) {
      setSaveMessage({
        text: 'No configuration selected to update',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    
    if (selectedTimezones.length === 0) {
      setSaveMessage({
        text: 'Please select at least one timezone',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    
    try {
      setIsSaving(true);
      
      // Prepare the updated configuration
      const updatedConfig: Partial<TimezoneConfig> = {
        timezones: selectedTimezones
      };
      
      // Update the configuration in the API
      await timezoneApi.updateConfiguration(selectedConfigToUpdate, updatedConfig);
      
      // Save any unsaved meetings to the database
      await persistMeetings(selectedConfigToUpdate);
      
      // Update the local state
      setSavedConfigs(savedConfigs.map(config => 
        config._id === selectedConfigToUpdate 
          ? { ...config, timezones: selectedTimezones }
          : config
      ));
      
      setSaveMessage({
        text: 'Configuration updated successfully',
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error updating configuration:', error);
      setSaveMessage({
        text: 'Failed to update configuration',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  // Function to persist meetings to the database
  const persistMeetings = async (configId: string) => {
    try {
      // Filter meetings that haven't been persisted yet
      const unpersistMeetings = currentMeetings.filter(meeting => !meeting.isPersisted);
      
      // Helper function to convert Tailwind color class to hex
      const tailwindToHex = (colorClass: string): string => {
        // Map Tailwind colors to hex values
        const colorMap: Record<string, string> = {
          'bg-blue-500': '#3B82F6',
          'bg-green-500': '#10B981',
          'bg-purple-500': '#8B5CF6',
          'bg-rose-500': '#F43F5E',
          'bg-amber-500': '#F59E0B',
          'bg-cyan-500': '#06B6D4',
          'bg-emerald-500': '#10B981',
          'bg-indigo-500': '#6366F1',
        };
        
        return colorMap[colorClass] || '#3B82F6'; // Default to blue if not found
      };
      
      // First, get all existing meetings for this configuration
      // This will help us identify which meetings were deleted
      let existingMeetings: any[] = [];
      try {
        existingMeetings = await meetingService.getMeetingsByConfig(configId);
        console.log('Existing meetings in DB:', existingMeetings.length);
      } catch (error) {
        console.error('Error fetching existing meetings:', error);
      }
      
      // Create a map of current meeting IDs for quick lookup
      // Use a Map instead of a Set to store additional information about each meeting
      const currentMeetingsMap = new Map();
      
      // Store information about each current meeting for better tracking
      currentMeetings
        .filter(m => m && m.id)
        .forEach(m => {
          const isLocalId = typeof m.id === 'string' && m.id.startsWith('local-');
          currentMeetingsMap.set(m.id, {
            meeting: m,
            isLocalId,
            title: m.title || 'Untitled Meeting'
          });
        });
      
      // Delete meetings that exist in the database but are not in current state
      // (These are the ones that have been deleted in the UI)
      for (const existingMeeting of existingMeetings) {
        // Handle the difference between _id (from MongoDB) and id (from our frontend)
        const meetingId = existingMeeting.id || existingMeeting._id;
        
        // Make sure the meeting has a valid ID before trying to delete it
        if (existingMeeting && meetingId) {
          // Only delete if the meeting is truly not in our current state
          if (!currentMeetingsMap.has(meetingId)) {
            try {
              console.log('Deleting meeting from database that was removed in UI:', meetingId);
              await meetingService.deleteMeeting(meetingId);
            } catch (error) {
              console.error('Error deleting removed meeting:', meetingId, error);
            }
          } else {
            console.log('Meeting still exists in UI, will update:', meetingId);
          }
        } else {
          console.warn('Found meeting without valid ID in database:', existingMeeting);
        }
      }
      
      // Create all unsaved meetings
      for (const meeting of currentMeetings) {
        // Skip invalid meetings or those that can't be processed properly
        if (!meeting || !meeting.title) {
          console.warn('Skipping invalid meeting:', meeting);
          continue;
        }
        
        try {
          const startDateTime = meeting.date.set({ hour: meeting.startHour });
          const endDateTime = meeting.date.set({ hour: meeting.endHour });
          
          // Determine if this is a new meeting or an existing one
          const isLocalMeeting = typeof meeting.id === 'string' && meeting.id.startsWith('local-');
          const isExistingInDb = !isLocalMeeting && meeting.isPersisted;
          
          if (isLocalMeeting || !meeting.isPersisted) {
            // This is a new local meeting or one that hasn't been persisted yet
            console.log('Creating new meeting:', meeting.title);
            await meetingService.createMeeting({
              title: meeting.title,
              startDateTime: startDateTime.toISO(),
              endDateTime: endDateTime.toISO(),
              color: tailwindToHex(meeting.color),
              timezoneConfig: configId // Use the new configuration ID
            });
          } else if (isExistingInDb) {
            // This is an existing meeting that needs to be updated
            console.log('Updating existing meeting:', meeting.id, meeting.title);
            await meetingService.updateMeeting(meeting.id, {
              title: meeting.title,
              startDateTime: startDateTime.toISO(),
              endDateTime: endDateTime.toISO(),
              color: tailwindToHex(meeting.color)
            });
          }
        } catch (error) {
          console.error('Error handling meeting:', meeting.id, error);
        }
      }
      
      // Set success message
      if (unpersistMeetings.length > 0) {
        setSaveMessage({
          text: `${unpersistMeetings.length} meetings saved successfully`,
          type: 'success'
        });
        setTimeout(() => setSaveMessage(null), 3000);
      }
      
      return true;
    } catch (error) {
      console.error('Error persisting meetings:', error);
      setSaveMessage({
        text: 'Failed to save meetings',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      return false;
    }
  };
  
  // Handle clearing all timezones
  const handleClearAllTimezones = () => {
    setSelectedTimezones([]);
    setSaveMessage({
      text: 'All timezones cleared',
      type: 'success'
    });
    setTimeout(() => setSaveMessage(null), 3000);
  };

  // Open confirmation dialog for clearing all timezones
  const confirmClearAllTimezones = () => {
    setClearAllConfirmOpen(true);
  };

  // Execute clear all timezones after confirmation
  const executeClearAllTimezones = () => {
    handleClearAllTimezones();
    setClearAllConfirmOpen(false);
  };

  const handleLoadConfig = async (configId: string) => {
    try {
      const response = await timezoneApi.getConfiguration(configId);
      setSelectedTimezones(response.timezoneConfig.timezones);
      setSelectedConfigToUpdate(configId);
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
    try {
      // Check if this is the default configuration
      const configToDelete = savedConfigs.find(config => config._id === configId);
      const isDefault = configToDelete?.isDefault || false;
      
      await timezoneApi.deleteConfiguration(configId);
      
      // Update local state
      const updatedConfigs = savedConfigs.filter(config => config._id !== configId);
      setSavedConfigs([...updatedConfigs]);
      
      // Clear selected config to update if it was deleted
      if (selectedConfigToUpdate === configId) {
        setSelectedConfigToUpdate(null);
      }
      
      // If we deleted the default configuration, promote another one to default
      if (isDefault && updatedConfigs.length > 0) {
        const newDefaultConfig = updatedConfigs[0];
        await handleSetDefaultConfig(newDefaultConfig._id as string);
      }
      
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
      setSavedConfigs(savedConfigs.map(c => 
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
  
  // Handle setting a configuration as the default
  const handleSetDefaultConfig = async (configId: string) => {
    try {
      // For basic users, there can only be one default configuration
      // For pro users, we could allow multiple default configurations
      if (!isPro) {
        // Remove default status from all other configurations
        const updatedConfigs = savedConfigs.map(config => ({
          ...config,
          isDefault: config._id === configId
        }));
        setSavedConfigs(updatedConfigs);
      } else {
        // For pro users, just toggle the current one
        const updatedConfigs = savedConfigs.map(config => {
          if (config._id === configId) {
            return {
              ...config,
              isDefault: !config.isDefault
            };
          }
          return config;
        });
        setSavedConfigs(updatedConfigs);
      }
      
      // Update in the backend
      await timezoneApi.updateConfiguration(configId, { isDefault: true });
      
      setSaveMessage({
        text: 'Default configuration updated',
        type: 'success'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      
      // If we're in a basic account, make sure no other configuration is set as default
      if (!isPro) {
        const nonDefaultConfigs = savedConfigs.filter(config => 
          config._id !== configId && config.isDefault
        );
        
        for (const config of nonDefaultConfigs) {
          await timezoneApi.updateConfiguration(config._id as string, { isDefault: false });
        }
      }
      
      // Refresh configurations from server to ensure consistency
      const response = await timezoneApi.getConfigurations();
      setSavedConfigs(response.timezoneConfigs || []);
      
    } catch (error) {
      console.error('Error setting default configuration:', error);
      setSaveMessage({
        text: 'Failed to update default configuration',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };
  
  // Handle delete confirmation
  const confirmDeleteConfig = (configId: string) => {
    setConfigToDelete(configId);
    setDeleteConfirmOpen(true);
  };
  
  // Handle executing delete after confirmation
  const executeDeleteConfig = () => {
    if (!configToDelete) return;
    
    const idToDelete = configToDelete;
    const configBeingDeleted = savedConfigs.find(config => config._id === idToDelete);
    const isDefault = configBeingDeleted?.isDefault || false;
    
    // Reset state immediately to avoid any race conditions
    setConfigToDelete(null);
    setDeleteConfirmOpen(false);
    
    // Start deletion process
    timezoneApi.deleteConfiguration(idToDelete)
      .then(() => {
        // Update local state after successful deletion
        const updatedConfigs = savedConfigs.filter(config => config._id !== idToDelete);
        setSavedConfigs(updatedConfigs);
        
        // Clear selected config to update if it was deleted
        if (selectedConfigToUpdate === idToDelete) {
          setSelectedConfigToUpdate(null);
        }
        
        // If we deleted the default configuration, promote another one to default
        if (isDefault && updatedConfigs.length > 0) {
          const newDefaultConfig = updatedConfigs[0];
          handleSetDefaultConfig(newDefaultConfig._id as string);
        }
        
        setSaveMessage({
          text: 'Configuration deleted successfully',
          type: 'success'
        });
        setTimeout(() => setSaveMessage(null), 3000);
      })
      .catch(error => {
        console.error('Error deleting configuration:', error);
        setSaveMessage({
          text: 'Failed to delete configuration',
          type: 'error'
        });
        setTimeout(() => setSaveMessage(null), 3000);
      });
  };
  
  // Handle save confirmation
  const confirmSaveConfig = (configId: string) => {
    setConfigToSave(configId);
    setSaveConfirmOpen(true);
  };
  
  // Handle executing save after confirmation
  const executeSaveConfig = () => {
    if (configToSave) {
      // We're now calling our handleUpdateConfig without arguments
      // as it will use the selectedConfigToUpdate state
      handleUpdateConfig();
      setConfigToSave(null);
      setSaveConfirmOpen(false);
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
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xl font-semibold text-text-primary dark:text-text-primary-dark">Selected Timezones</h3>
            <button 
              onClick={confirmClearAllTimezones}
              className="px-3 py-1 bg-error/10 hover:bg-error/20 text-error dark:text-error-dark rounded-md border border-error/20 dark:border-error-dark/20 text-sm transition-colors flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Clear All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedTimezones.map((tz, index) => {
              // Assign color to timezone object to match the interface
              const tzWithColor = {
                ...tz,
                color: colorPalette[index % colorPalette.length]
              };
              
              return (
                <TimezoneCard
                  key={tzWithColor.identifier}
                  timezone={tzWithColor}
                  onRemove={() => handleRemoveTimezone(tzWithColor.identifier)}
                  onWorkingHoursChange={(start, end) => handleWorkingHoursChange(tzWithColor.identifier, start, end)}
                  timeFormat={timeFormat}
                />
              );
            })}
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
            timezoneConfigId={selectedConfigToUpdate || (savedConfigs.find(config => config.isDefault)?._id as string)}
            onMeetingsChange={handleMeetingsChange}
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
        
        {/* Display button to update selected configuration if one is active */}
        {selectedConfigToUpdate && (
          <div className="mb-4 p-3 bg-primary/5 dark:bg-primary-light/10 border border-primary/20 dark:border-primary-light/20 rounded text-text-primary dark:text-text-primary-dark flex justify-between items-center">
            <div>
              <p>Currently editing: <span className="font-medium">{savedConfigs.find(c => c._id === selectedConfigToUpdate)?.name}</span></p>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">
                You can save your changes to update this configuration
              </p>
            </div>
            <button 
              className="ml-4 px-4 py-2 bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white rounded transition-colors"
              onClick={() => confirmSaveConfig(selectedConfigToUpdate)}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Update'}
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
            className="bg-primary dark:bg-primary-light hover:bg-primary/90 dark:hover:bg-primary-light/90 text-white px-4 py-2 rounded transition-colors disabled:bg-text-secondary/30 dark:disabled:bg-text-secondary/30 disabled:text-text-secondary/50 dark:disabled:text-text-secondary-dark/50"
            onClick={handleSaveConfig}
            disabled={isSaving || !canSaveMore}
          >
            {isSaving ? 'Saving...' : 'Save As New'}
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
                      className={`p-1.5 rounded-full mr-2 ${
                        config.isDefault ? 
                        'text-yellow-500 dark:text-yellow-400' : 
                        'text-text-secondary dark:text-text-secondary-dark hover:text-yellow-500 dark:hover:text-yellow-400'
                      }`}
                      onClick={() => handleSetDefaultConfig(config._id as string)}
                      title={config.isDefault ? "Default configuration" : "Set as default"}
                      aria-label={config.isDefault ? "Default configuration" : "Set as default"}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill={config.isDefault ? "currentColor" : "none"} stroke="currentColor" strokeWidth={config.isDefault ? "0" : "1.5"}>
                        <path fillRule="evenodd" d="M10 15.27L16.18 19l-1.64-7.03L20 7.24l-7.19-.61L10 0 7.19 6.63 0 7.24l5.46 4.73L3.82 19z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button 
                      className="p-1.5 rounded-full mr-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light"
                      onClick={() => handleEditConfigName(config)}
                      title="Edit name"
                      aria-label="Edit configuration name"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                    <button 
                      className="p-1.5 rounded-full mr-2 text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light"
                      onClick={() => handleLoadConfig(config._id as string)}
                      title="Load configuration"
                      aria-label="Load configuration"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button 
                      className="p-1.5 rounded-full text-text-secondary dark:text-text-secondary-dark hover:text-error dark:hover:text-error-dark"
                      onClick={() => confirmDeleteConfig(config._id as string)}
                      title="Delete configuration"
                      aria-label="Delete configuration"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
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
      
      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={executeDeleteConfig}
        title="Delete Configuration"
        message="Are you sure you want to delete this configuration? This action cannot be undone."
        confirmText="Yes, Delete"
        cancelText="Cancel"
        type="danger"
      />
      
      {/* Save Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={saveConfirmOpen}
        onClose={() => setSaveConfirmOpen(false)}
        onConfirm={executeSaveConfig}
        title="Save Changes"
        message="Are you sure you want to save your changes to this configuration? This will overwrite the existing configuration."
        confirmText="Yes, Save Changes"
        cancelText="Cancel"
        type="warning"
      />
      
      {/* Clear All Timezones Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={clearAllConfirmOpen}
        onClose={() => setClearAllConfirmOpen(false)}
        onConfirm={executeClearAllTimezones}
        title="Clear All Timezones"
        message="Are you sure you want to remove all timezones from your dashboard? This action cannot be undone and will not affect your saved configurations."
        confirmText="Yes, Clear All"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default TimezoneManager;
