# Meeting Time Zone Visualizer - Technical Specification

## Overview
The Meeting Time Zone Visualizer is a web application designed to solve the problem of coordinating meetings across multiple time zones. It provides a simple, highly visual interface that allows users to add locations or specific time zones and displays them side-by-side on a timeline, highlighting overlapping standard working hours to help identify optimal meeting times.

## Target Audience
- Remote teams with members distributed across different time zones
- Freelancers with international clients
- Global organizations coordinating across regional offices
- Conference and event organizers working with international participants

## Core Features

### 1. Time Zone Selection
- **Location/Time Zone Search**: Users can search and add locations by city name or time zone identifier (e.g., "New York", "Pacific Time", "UTC+2")
  - Implemented with smart ranking algorithm that prioritizes matches by relevance
  - Includes all 400+ IANA timezone database entries
- **Quick Add Common Time Zones**: Pre-populated list of popular business hubs (SF, NYC, London, Singapore, etc.)
  - Implemented with quick-access buttons for major business centers
- **Custom Time Zone Addition**: Ability to manually select a UTC offset
  - Implemented with intuitive interface
- **Save Favorite Sets**: Users can save combinations of time zones for quick access later
  - Implemented with MongoDB storage and UI for managing configurations
  - Added ability to name, edit, and delete saved configurations
  - Implemented membership limits (3 saved configurations for Basic users)

### 2. Visualization Components
- **Time Zone Timeline**: Horizontal timeline showing 24 hours for each selected time zone
  - Implemented with responsive design that adapts to screen size
  - Added perspective switching to view timeline from different timezone viewpoints
- **Working Hours Highlighting**: Default 9am-5pm working hours highlighted for each time zone
  - Implemented with customizable color coding
  - Added proper dark mode support
- **Customizable Working Hours**: Ability to adjust working hours for each time zone
  - Implemented with time picker controls
  - Added persistent storage of custom working hours
- **Overlap Indicator**: Clear visual indication of time periods where all selected time zones have working hours
  - Implemented with optimal meeting time algorithm
  - Added dedicated optimal times row for better visibility
  - Added dotted border indicators on timeline to highlight overlapping times
- **Current Time Indicator**: Visual marker showing current time in each time zone
  - Implemented with real-time updates
- **Day/Night Visualization**: Subtle background shading indicating daytime/nighttime
  - In development

### 3. Date Selection
- **Date Picker**: Calendar interface to select specific dates
  - Implemented with intuitive UI and date navigation
- **Date Navigation**: Forward/backward controls to check different days
  - Implemented with today, tomorrow quick navigation
- **Day of Week Awareness**: Highlight weekends differently in the visualization
  - Implemented with customizable weekend days from user settings

### 4. User Interface Elements
- **Timezone Cards**: Each added time zone gets a card with:
  - Location name
  - Current time (with real-time updates)
  - UTC offset
  - Working hours settings
  - Remove button
- **Best Meeting Time Suggestion**: Automatically suggested optimal meeting slots
  - Implemented with algorithm to find overlapping working hours
  - Shows duration and formatted time ranges
  - Added visual indicators directly on timeline
- **Responsive Layout**: Adapts to desktop, tablet, and mobile views
  - Implemented with Tailwind CSS

### 5. Additional Features
- **Meeting Scheduling**: Interactive meeting creation on timeline
  - Implemented drag-and-drop functionality to create meetings
  - Added create, view, edit, and delete capabilities
  - Implemented intelligent overlapping meeting visualization
  - Added timezone-specific time conversion for meetings
- **Shareable Links**: Generate links that can be shared with team members, preserving selected time zones
  - In development
- **Meeting Duration Selector**: Specify required meeting length to find suitable slots
  - Implemented with meeting duration selection during creation
- **Dark/Light Mode**: Toggle between UI themes
  - Implemented with full application support
  - Added persistent user preference storage
- **Export Options**: Save visualization as image or PDF
  - In development (Pro feature)
- **Recurring Meeting Analysis**: View how a recurring meeting time performs across different time zones over time
  - In development (Pro feature)
- **Daylight Saving Time Awareness**: Account for DST transitions in relevant time zones
  - Implemented basic DST support
  - Enhanced DST visualization in development

### 6. User Management & Authentication
- **User Registration**: Email and password-based account creation
  - Implemented with JWT token authentication
- **Secure Authentication**: JWT token-based authentication system
  - Implemented with proper token handling and storage
- **Protected Routes**: Certain features accessible only to logged-in users
  - Implemented with React Router and authentication context
- **Password Security**: Bcrypt hashing for secure password storage
  - Implemented with server-side hashing
- **Persistent Sessions**: Maintain user state across browser sessions
  - Implemented with localStorage token persistence

### 7. Membership Plans
- **Basic Plan (Free)**:
  - Core timezone visualization features
  - Up to 3 saved timezone configurations
  - Standard support
- **Pro Plan ($5/month)**:
  - Unlimited saved configurations
  - Google Calendar integration (in development)
  - Export options (PDF, PNG, CSV) (in development)
  - Team sharing capabilities (in development)
  - Priority support
  - Recurring meeting analysis (in development)

## Technical Stack

### Frontend
- **Framework**: React with TypeScript
- **Routing**: React Router for navigation
- **Styling**: Tailwind CSS for responsive design
- **State Management**: React Context API
- **DateTime Handling**: Luxon for timezone calculations
- **Authentication**: JWT token-based authentication

### Backend
- **Server**: Node.js with Express
- **Database**: MongoDB with Mongoose ORM
- **Authentication**: JWT for secure user sessions
- **Password Security**: bcryptjs for password hashing
- **API**: RESTful API design pattern

### Data Models
- **User Model**:
  - Basic user information (name, email)
  - Hashed password
  - Membership plan details (plan type, start/expiry dates)
  - Account creation timestamp
  
- **TimezoneConfig Model**:
  - Configuration name
  - User reference (owner)
  - Array of timezone settings
    - Timezone identifier
    - City/location name
    - Working hours settings
  - Default flag
  - Creation and update timestamps
  
- **UserSettings Model**:
  - User reference (owner)
  - Time format preference (12h/24h)
  - Theme preference (light/dark)
  - Default working hours (start/end times)
  - Weekend days selection
  - Creation and update timestamps
  
- **UserActivity Model**:
  - User reference
  - Activity type (login, create configuration, etc.)
  - Activity timestamp
  - Additional metadata

## Membership Model

The Meeting Time Zone Visualizer offers two membership tiers:

### Basic (Free)
- Access to core time zone visualization features
- Ability to add and compare multiple time zones
- Basic working hours customization
- Manual meeting time selection
- Limited saved configurations (up to 3)
- Meeting creation and management

### Pro ($5/month)
- All Basic features
- Google Calendar integration (coming soon)
- Unlimited saved configurations
- Export to PDF, PNG, and CSV formats (coming soon)
- Team sharing features (coming soon)
- Recurring meeting analysis (coming soon)
- Email notifications for optimal meeting times
- Priority support

Most functionality is available in the Basic plan, ensuring users can effectively use the application without paying. The Pro plan adds convenience features, integrations, and advanced tools for power users.

## Technical Architecture

### Frontend
- **Framework**: React.js with TypeScript
- **State Management**: React Context API
- **Styling**: 
  - Tailwind CSS for utility classes
  - Custom color system with light/dark mode variants
- **Key Components**:
  - `App`: Main container
  - `TimeZoneSelector`: Interface for searching and adding time zones
  - `TimeZoneCard`: Individual time zone display with controls
  - `Timeline`: Core visualization component
  - `DatePicker`: Calendar interface
  - `OverlapIndicator`: Shows optimal meeting times
  - `SettingsPanel`: User preferences
  - `TimezoneManager`: Overall timezone management
  - `MeetingModal`: Meeting creation and editing interface

### Backend
- **Language**: Node.js with Express
- **Features**:
  - User authentication with JWT
  - MongoDB integration for data persistence
  - Settings and configuration storage
  - RESTful API endpoints for all operations

### Data Sources and Libraries
- **Time Zone Data**: Luxon for timezone handling
- **Location Database**: Complete IANA timezone database with city mapping
- **Visualization**: Custom React components with Tailwind styling

## Implementation Details

### Timezone Database
The application uses the complete IANA timezone database, providing access to all internationally recognized timezones. Each timezone includes:

- Standard name (e.g., "Eastern Time")
- City name (e.g., "New York")
- Country (e.g., "USA")
- UTC offset with DST indication (e.g., "UTC-5/UTC-4")
- IANA identifier (e.g., "America/New_York")

### Optimal Meeting Time Algorithm
The application includes a sophisticated algorithm to determine optimal meeting times:

1. For each 30-minute slot in the day:
   - Converts the time to the local time in each timezone
   - Checks if the time falls within working hours for all timezones
   - Adds valid slots to a candidates list

2. Adjacent time slots are then combined into continuous ranges:
   - Creates time ranges with start and end times
   - Calculates the duration of each optimal meeting window
   - Presents the results in an easy-to-understand format
   - Highlights the slots directly on the timeline visualization

### Meeting Management System
The application includes a complete meeting scheduling system:

1. Interactive creation:
   - Drag across timeline to select time range
   - Set meeting title and details
   - Automatic timezone conversion

2. Visualization:
   - Color-coded meeting blocks on timeline
   - Intelligent stacking for overlapping meetings
   - Clear duration and time display

3. Management:
   - Edit meeting details and times
   - Delete unwanted meetings
   - View meeting details in any timezone perspective

### Smart Search Functionality
The timezone search implements a ranking algorithm:

1. Exact matches on city or timezone name receive highest rank
2. Partial matches on the start of a name receive high rank
3. Substring matches receive medium rank
4. Fuzzy matches receive lower rank
5. Results are sorted by rank and then alphabetically

## User Experience Design

### Responsive Design Strategy
- **Desktop**: Side-by-side layout with controls on left, visualization on right
- **Tablet**: Stacked layout with controls above visualization
- **Mobile**: Fully stacked layout with collapsible sections

## Implementation Phases

### Phase 1: Core Functionality (Completed)
- Basic application setup
- Authentication system
- Timezone search and selection
- Basic timeline visualization
- Working hours display

### Phase 2: Enhanced Visualization (Completed)
- Optimal meeting time algorithm
- Interactive timeline
- Working hours customization
- Date selection
- Dark/light mode themes

### Phase 3: Meeting Management (Completed)
- Interactive meeting creation
- Meeting visualization on timeline
- Meeting editing and deletion
- Timezone conversion for meetings

### Phase 4: User Experience Enhancements (Completed)
- Settings persistence
- Saved configurations
- Perspective switching
- Weekend day customization
- Header and UI improvements

### Phase 5: Advanced Features (In Progress)
- Shareable configurations
- Export functionality
- Enhanced DST visualization
- Google Calendar integration
- Team sharing capabilities

## Production Deployment

For production deployment, the application will use:
- Frontend hosting on Vercel or Netlify
- Backend API on a Node.js hosting provider (Heroku, DigitalOcean, etc.)
- MongoDB Atlas for database hosting
- Environment-specific configuration management
- CI/CD pipeline for automated testing and deployment