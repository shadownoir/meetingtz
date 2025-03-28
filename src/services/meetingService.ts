import { meetingApi, MeetingData } from './api';
import { DateTime } from 'luxon';

export interface Meeting {
  id: string;
  title: string;
  startDateTime: string;
  endDateTime: string;
  color: string;
  timezoneConfig: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMeetingInput {
  title: string;
  startDateTime: string;
  endDateTime: string;
  color?: string;
  timezoneConfig: string;
}

export interface UpdateMeetingInput {
  title?: string;
  startDateTime?: string;
  endDateTime?: string;
  color?: string;
}

// Transform database meeting to frontend meeting with DateTime objects
export const transformMeeting = (meeting: Meeting) => {
  return {
    ...meeting,
    startDateTime: DateTime.fromISO(meeting.startDateTime),
    endDateTime: DateTime.fromISO(meeting.endDateTime),
    createdAt: DateTime.fromISO(meeting.createdAt),
    updatedAt: DateTime.fromISO(meeting.updatedAt)
  };
};

// Transform frontend meeting to database format
export const prepareForApi = (meeting: any) => {
  const prepared: any = { ...meeting };
  
  // Convert DateTime objects to ISO strings
  if (meeting.startDateTime && typeof meeting.startDateTime !== 'string') {
    prepared.startDateTime = meeting.startDateTime.toISO();
  }
  
  if (meeting.endDateTime && typeof meeting.endDateTime !== 'string') {
    prepared.endDateTime = meeting.endDateTime.toISO();
  }
  
  return prepared;
};

export const meetingService = {
  // Get all meetings
  getAllMeetings: async () => {
    try {
      const response = await meetingApi.getAllMeetings();
      return response.map(transformMeeting);
    } catch (error) {
      console.error('Error fetching meetings:', error);
      throw error;
    }
  },

  // Get meetings for a specific configuration
  getMeetingsByConfig: async (configId: string) => {
    try {
      const response = await meetingApi.getMeetingsByConfig(configId);
      return response.map(transformMeeting);
    } catch (error) {
      console.error('Error fetching meetings for config:', error);
      throw error;
    }
  },

  // Get meeting by ID
  getMeeting: async (id: string) => {
    try {
      const response = await meetingApi.getMeeting(id);
      return transformMeeting(response);
    } catch (error) {
      console.error('Error fetching meeting:', error);
      throw error;
    }
  },

  // Create a new meeting
  createMeeting: async (meeting: CreateMeetingInput) => {
    try {
      const preparedMeeting = prepareForApi(meeting);
      const response = await meetingApi.createMeeting(preparedMeeting);
      return transformMeeting(response);
    } catch (error) {
      console.error('Error creating meeting:', error);
      throw error;
    }
  },

  // Update an existing meeting
  updateMeeting: async (id: string, meeting: UpdateMeetingInput) => {
    try {
      const preparedUpdate = prepareForApi(meeting);
      const response = await meetingApi.updateMeeting(id, preparedUpdate);
      return transformMeeting(response);
    } catch (error) {
      console.error('Error updating meeting:', error);
      throw error;
    }
  },

  // Delete a meeting
  deleteMeeting: async (id: string) => {
    try {
      await meetingApi.deleteMeeting(id);
    } catch (error) {
      console.error('Error deleting meeting:', error);
      throw error;
    }
  }
};
