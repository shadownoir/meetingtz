## Important Project Documents
- **PROJECT.md** - Details about application, this file is over 200 lines
- **PROGRESS.md** - Progress tracking for completed implementation tasks, analyze this file to avoid duplicating work
- **STRUCTURE.md** - Folder and project structure with infrastructure properties in detail
- **DESIGN.md** - All design-related specifications and guidelines for maintaining design consistency
- **INSTALLATION.md** - Complete installation instructions for the website
- **COMPONENTS.md** - Everything is component any new element you designed name it and place it in side this document to be aware what components you have. to not recreate them.

analyze all of files entirely as they may be more than 200 of lines and you missed the important information

## Meeting Persistence Implementation Plan

### Overview
Currently, meetings created in the TimezoneTimeline component are only stored in local state and lost when the page refreshes. The goal is to implement database persistence for meetings, allowing them to be saved, loaded, edited, and deleted via API endpoints.

### Database Schema
We will create a Meeting model in MongoDB with the following structure:

```javascript
// Meeting.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MeetingSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  startDateTime: {
    type: Date,
    required: true
  },
  endDateTime: {
    type: Date,
    required: true
  },
  color: {
    type: String,
    default: '#93C5FD'
  },
  timezoneConfig: {
    type: Schema.Types.ObjectId,
    ref: 'TimezoneConfig'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Meeting', MeetingSchema);
```

### API Endpoints
We will create the following RESTful endpoints in the server:

1. **GET /api/meetings** - Get all meetings for the authenticated user
2. **GET /api/meetings/:id** - Get a specific meeting by ID
3. **POST /api/meetings** - Create a new meeting
4. **PUT /api/meetings/:id** - Update an existing meeting
5. **DELETE /api/meetings/:id** - Delete a meeting

### Frontend Integration
We will create a new service module for handling meeting API calls:

```typescript
// meetingService.ts
import { api } from './api';

export interface Meeting {
  id: string;
  title: string;
  startDateTime: string;
  endDateTime: string;
  color: string;
  timezoneConfig?: string;
  createdAt: string;
  updatedAt: string;
}

export const meetingService = {
  // Get all meetings
  getAllMeetings: async (): Promise<Meeting[]> => {
    const response = await api.get('/meetings');
    return response.data;
  },

  // Get meeting by ID
  getMeeting: async (id: string): Promise<Meeting> => {
    const response = await api.get(`/meetings/${id}`);
    return response.data;
  },

  // Create a new meeting
  createMeeting: async (meeting: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'>): Promise<Meeting> => {
    const response = await api.post('/meetings', meeting);
    return response.data;
  },

  // Update an existing meeting
  updateMeeting: async (id: string, meeting: Partial<Meeting>): Promise<Meeting> => {
    const response = await api.put(`/meetings/${id}`, meeting);
    return response.data;
  },

  // Delete a meeting
  deleteMeeting: async (id: string): Promise<void> => {
    await api.delete(`/meetings/${id}`);
  }
};
```

### Integration with TimezoneTimeline Component
The TimezoneTimeline component will be modified to:

1. Load meetings from the API when the component mounts
2. Save new meetings to the API when created
3. Update meetings in the API when edited
4. Delete meetings from the API when removed

### Integration with TimezoneManager Component
The TimezoneManager component will be updated to:

1. Pass loaded meetings to the TimezoneTimeline component
2. Handle loading, saving, and error states for meetings

### Implementation Steps

1. **Backend**:
   - Create Meeting model in MongoDB
   - Implement API routes for CRUD operations
   - Add middleware for authentication and validation
   - Write controller logic for each endpoint

2. **Frontend**:
   - Create meeting service for API communication
   - Update TimezoneTimeline to use the API for persistence
   - Add loading and error states for meeting operations
   - Ensure proper data transformation between frontend and backend models

3. **Testing**:
   - Test API endpoints with Postman or similar tool
   - Verify data persistence across page refreshes
   - Test error handling and edge cases

### Data Transformation
Since the frontend and backend may use different date/time formats:

1. Frontend will use Luxon DateTime objects for manipulation
2. When sending to the API, convert to ISO strings
3. When receiving from the API, parse ISO strings back to DateTime objects

### Security Considerations
- Meetings will be associated with the authenticated user
- API endpoints will check user ownership before allowing operations
- Input validation on both client and server side