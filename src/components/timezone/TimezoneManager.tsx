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
import UpgradeModal from '../shared/UpgradeModal';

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
  
  // Add state for upgrade modal
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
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
    
    // Basic plan users are limited to 5 timezones
    // Since we can't directly access isPro, we check if the user has reached the limit
    const isBasicPlan = user && !user.hasOwnProperty('isPro');
    if (isBasicPlan && selectedTimezones.length >= 5) {
      setSaveMessage({
        text: 'Basic plan is limited to 5 timezones. Upgrade to Pro for unlimited timezones.',
        type: 'error'
      });
      setTimeout(() => setSaveMessage(null), 3000);
      setShowUpgradeModal(true);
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
      {/* Top section with search and date selection */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/5 dark:to-secondary/5 p-6 rounded-lg mb-6 border border-border/20 dark:border-border-dark/20">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Timezone Search Section */}
          <div className="flex-1">
            <TimezoneSearch onSelect={handleAddTimezone} />
          </div>
          
          {/* Date Selection Section */}
          <div className="lg:w-96">
            <h3 className="text-base font-medium text-text-primary dark:text-text-primary-dark mb-2">Date Selection</h3>
            
            {selectedDate && (
              <div className="flex items-center mb-3">
                <span className="text-lg font-medium text-text-primary dark:text-text-primary-dark">
                  {selectedDate.toFormat('MMMM d, yyyy')}
                </span>
                {selectedDate.weekday % 7 === 0 || selectedDate.weekday % 7 === 6 ? (
                  <span className="text-sm text-orange-500 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded ml-2">
                    Weekend day
                  </span>
                ) : null}
              </div>
            )}
            
            <DatePicker 
              selectedDate={selectedDate} 
              onDateChange={setSelectedDate}
              hideTitle={true}
              noBorder={true}
            />
          </div>
        </div>
      </div>
      
      {/* Selected Timezones */}
      {selectedTimezones.length > 0 ? (
        <div className="mb-6 bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/5 dark:to-secondary/5 p-6 rounded-lg border border-border/20 dark:border-border-dark/20">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-medium text-text-primary dark:text-text-primary-dark">Selected Timezones</h3>
            <button 
              onClick={confirmClearAllTimezones}
              className="px-3 py-1 bg-error/10 hover:bg-error/20 text-error dark:text-error-dark rounded-md border border-error/20 dark:border-error-dark/20 text-sm transition-colors flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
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
      
      {/* Save Config - Redesigned */}
      <div className="bg-card dark:bg-card-dark rounded-lg shadow-sm border border-border/20 dark:border-border-dark/30 overflow-hidden mb-6">
        <div className="flex justify-between items-center px-6 py-4 border-b border-border/10 dark:border-border-dark/20">
          <h2 className="text-lg font-medium text-text-primary dark:text-text-primary-dark">Save Config</h2>
          {saveMessage && (
            <div className={`px-3 py-1.5 rounded text-sm flex items-center ${
              saveMessage.type === 'success' ? 'bg-success/10 text-success dark:text-success-dark' : 'bg-error/10 text-error dark:text-error-dark'
            }`}>
              <span className="mr-1.5">
                {saveMessage.type === 'success' ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 011.414 0L9 10.586 7.707 9.293a1 1 0 00-1.414-1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                )}
              </span>
              {saveMessage.text}
            </div>
          )}
        </div>
        
        <div className="p-6">
          {/* Pro Upgrade Notice */}
          {!canSaveMore && !isPro && (
            <div className="mb-5 bg-gradient-to-r from-warning/5 to-warning/10 dark:from-warning-dark/10 dark:to-warning-dark/5 rounded-lg overflow-hidden">
              <div className="px-5 py-4 flex items-start border border-warning/20 dark:border-warning-dark/20 rounded-lg">
                <div className="flex-shrink-0 mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-warning dark:text-warning-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-warning dark:text-warning-dark font-medium">You've reached the limit of 3 saved configurations on the Basic plan.</p>
                  <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">Upgrade to Pro for unlimited configurations and more features.</p>
                  <button 
                    className="mt-3 bg-primary text-white hover:bg-primary-dark dark:bg-primary-light dark:hover:bg-primary-light/90 dark:text-background-dark px-4 py-1.5 rounded-md text-sm font-medium transition-colors duration-150"
                    onClick={() => setShowUpgradeModal(true)}
                  >
                    Upgrade to Pro
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Currently Editing */}
          {selectedConfigToUpdate && (
            <div className="mb-5 bg-primary/5 dark:bg-primary-light/10 rounded-lg overflow-hidden">
              <div className="px-5 py-4 flex justify-between items-center border border-primary/20 dark:border-primary-light/20 rounded-lg">
                <div>
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary dark:text-primary-light mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                    <span className="text-text-primary dark:text-text-primary-dark">
                      Editing: <span className="font-medium">{savedConfigs.find(c => c._id === selectedConfigToUpdate)?.name}</span>
                    </span>
                  </div>
                  <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1 ml-7">
                    Save changes to update this configuration
                  </p>
                </div>
                <button 
                  className="flex items-center px-4 py-1.5 bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white dark:text-background-dark rounded-md transition-colors text-sm font-medium"
                  onClick={() => confirmSaveConfig(selectedConfigToUpdate)}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.707-9.293a1 1 0 011.414 0L9 10.586 7.707 9.293a1 1 0 00-1.414-1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Update
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Save As New */}
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <input 
                type="text"
                className="w-full p-2.5 pl-10 border border-border dark:border-border-dark rounded-md bg-background dark:bg-background-dark/70 text-text-primary dark:text-text-primary-dark focus:border-primary dark:focus:border-primary-light focus:ring-1 focus:ring-primary dark:focus:ring-primary-light transition-all"
                placeholder="New configuration name"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                disabled={!canSaveMore || isSaving}
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary dark:text-text-secondary-dark">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
                </svg>
              </span>
            </div>
            <button 
              className="bg-primary hover:bg-primary/90 dark:bg-primary-light dark:hover:bg-primary-light/90 text-white dark:text-background-dark px-4 py-2.5 rounded-md transition-colors font-medium flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSaveConfig}
              disabled={isSaving || !canSaveMore || !configName.trim()}
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.707-9.293a1 1 0 011.414 0L9 10.586 7.707 9.293a1 1 0 00-1.414-1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Save As New
                </>
              )}
            </button>
          </div>
          
          {/* Saved configurations list */}
          <div className="mt-6 border-t border-border/10 dark:border-border-dark/20 pt-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-text-primary dark:text-text-primary-dark flex items-center">
                Your Saved Configs 
                {savedConfigs.length > 0 && (
                  <span className="ml-2 bg-primary/10 dark:bg-primary-light/10 text-primary dark:text-primary-light text-xs px-2 py-0.5 rounded-full">
                    {savedConfigs.length}{!isPro ? '/3' : ''}
                  </span>
                )}
              </h3>
            </div>
            
            {isLoading ? (
              <div className="text-center py-6">
                <p className="text-text-secondary dark:text-text-secondary-dark">Loading saved configurations...</p>
              </div>
            ) : savedConfigs.length > 0 ? (
              <div className="grid gap-3">
                {savedConfigs.map(config => (
                  <div key={config._id} 
                    className={`border ${selectedConfigToUpdate === config._id ? 'border-primary dark:border-primary-light' : 'border-border/20 dark:border-border-dark/30'} rounded-md p-3 relative transition-all hover:shadow-sm ${selectedConfigToUpdate === config._id ? 'bg-primary/5 dark:bg-primary-light/5' : 'bg-background/50 dark:bg-background-dark/20'}`}
                  >
                    <div className="flex justify-between">
                      <div className="flex-1 mr-4">
                        <div className="flex items-center">
                          <span className="font-medium text-text-primary dark:text-text-primary-dark mr-2">{config.name}</span>
                          {config.isDefault && (
                            <span className="bg-yellow-100 dark:bg-yellow-800/40 text-yellow-600 dark:text-yellow-400 text-xs px-1.5 py-0.5 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-text-secondary dark:text-text-secondary-dark mt-1 flex items-center">
                          <span className="mr-2">{config.timezones.length} timezone{config.timezones.length !== 1 ? 's' : ''}</span>
                          <span className="w-1 h-1 rounded-full bg-border dark:bg-border-dark inline-block mr-2"></span>
                          <span>Updated {new Date(config.updatedAt || '').toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <button 
                          className={`p-1.5 rounded-full ${
                            config.isDefault ? 
                            'text-yellow-500 dark:text-yellow-400' : 
                            'text-text-secondary dark:text-text-secondary-dark hover:text-yellow-500 dark:hover:text-yellow-400'
                          }`}
                          onClick={() => handleSetDefaultConfig(config._id as string)}
                          title={config.isDefault ? "Default configuration" : "Set as default"}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill={config.isDefault ? "currentColor" : "none"} stroke="currentColor" strokeWidth={config.isDefault ? "0" : "1.5"}>
                            <path fillRule="evenodd" d="M10 15.27L16.18 19l-1.64-7.03L20 7.24l-7.19-.61L10 0 7.19 6.63 0 7.24l5.46 4.73L3.82 19z" clipRule="evenodd" />
                          </svg>
                        </button>
                        <button 
                          className="p-1.5 rounded-full text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light"
                          onClick={() => handleEditConfigName(config)}
                          title="Edit name"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button 
                          className="p-1.5 rounded-full text-text-secondary dark:text-text-secondary-dark hover:text-primary dark:hover:text-primary-light"
                          onClick={() => handleLoadConfig(config._id as string)}
                          title="Load configuration"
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
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-background/50 dark:bg-background-dark/20 rounded-lg border border-border/20 dark:border-border-dark/30">
                <p className="text-text-secondary dark:text-text-secondary-dark">You don't have any saved configurations yet</p>
                <p className="text-sm text-text-tertiary dark:text-text-tertiary-dark mt-1">Save your current setup to access it later</p>
              </div>
            )}
          </div>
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
      
      {/* Upgrade Modal */}
      <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
    </div>
  );
};

export default TimezoneManager;
