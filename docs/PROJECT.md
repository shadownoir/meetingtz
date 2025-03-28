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
  - ✅ Implemented with smart ranking algorithm that prioritizes matches by relevance
  - ✅ Includes all 400+ IANA timezone database entries
- **Quick Add Common Time Zones**: Pre-populated list of popular business hubs (SF, NYC, London, Singapore, etc.)
  - ✅ Implemented with quick-access buttons for major business centers
- **Custom Time Zone Addition**: Ability to manually select a UTC offset
- **Save Favorite Sets**: Users can save combinations of time zones for quick access later
  - ✅ Backend API implemented with MongoDB storage
  - ⏳ Frontend integration in progress

### 2. Visualization Components
- **Time Zone Timeline**: Horizontal timeline showing 24 hours for each selected time zone
  - ✅ Implemented with responsive design
- **Working Hours Highlighting**: Default 9am-5pm working hours highlighted for each time zone
  - ✅ Implemented with customizable color coding
- **Customizable Working Hours**: Ability to adjust working hours for each time zone
  - ✅ Implemented with time picker controls
- **Overlap Indicator**: Clear visual indication of time periods where all selected time zones have working hours
  - ✅ Implemented with optimal meeting time algorithm
- **Current Time Indicator**: Visual marker showing current time in each time zone
  - ✅ Implemented with real-time updates
- **Day/Night Visualization**: Subtle background shading indicating daytime/nighttime
  - ⏳ In development

### 3. Date Selection
- **Date Picker**: Calendar interface to select specific dates
  - ⏳ In development
- **Date Navigation**: Forward/backward controls to check different days
  - ⏳ In development
- **Day of Week Awareness**: Highlight weekends differently in the visualization
  - ⏳ In development

### 4. User Interface Elements
- **Timezone Cards**: Each added time zone gets a card with:
  - ✅ Location name
  - ✅ Current time (with real-time updates)
  - ✅ UTC offset
  - ✅ Working hours settings
  - ✅ Remove button
- **Best Meeting Time Suggestion**: Automatically suggested optimal meeting slots
  - ✅ Implemented with algorithm to find overlapping working hours
  - ✅ Shows duration and formatted time ranges
- **Responsive Layout**: Adapts to desktop, tablet, and mobile views
  - ✅ Implemented with Tailwind CSS

### 5. Additional Features
- **Shareable Links**: Generate links that can be shared with team members, preserving selected time zones
- **Meeting Duration Selector**: Specify required meeting length to find suitable slots
- **Dark/Light Mode**: Toggle between UI themes
- **Export Options**: Save visualization as image or PDF
- **Recurring Meeting Analysis**: View how a recurring meeting time performs across different time zones over time
- **Daylight Saving Time Awareness**: Account for DST transitions in relevant time zones

### 6. User Management & Authentication
- **User Registration**: Email and password-based account creation
- **Secure Authentication**: JWT token-based authentication system
- **Protected Routes**: Certain features accessible only to logged-in users
- **Password Security**: Bcrypt hashing for secure password storage
- **Persistent Sessions**: Maintain user state across browser sessions

### 7. Membership Plans
- **Basic Plan (Free)**:
  - Core timezone visualization features
  - Up to 3 saved timezone configurations
  - Standard support
- **Pro Plan ($5/month)**:
  - Unlimited saved configurations
  - Google Calendar integration
  - Export options (PDF, PNG, CSV)
  - Team sharing capabilities
  - Priority support
  - Recurring meeting analysis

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

## Membership Model

The Meeting Time Zone Visualizer offers two membership tiers:

### Basic (Free)
- Access to core time zone visualization features
- Ability to add and compare multiple time zones
- Basic working hours customization
- Manual meeting time selection
- Limited saved configurations (up to 3)

### Pro ($5/month)
- All Basic features
- Google Calendar integration
- Unlimited saved configurations
- Export to PDF, PNG, and CSV formats
- Team sharing features
- Recurring meeting analysis
- Email notifications for optimal meeting times
- Priority support

Most functionality is available in the Basic plan, ensuring users can effectively use the application without paying. The Pro plan adds convenience features, integrations, and advanced tools for power users.

*Note: Payment system integration is planned for future development.*

## Technical Architecture

### Frontend
- **Framework**: React.js with TypeScript
- **State Management**: React Context API or Redux
- **Styling**: 
  - Tailwind CSS for utility classes
  - CSS Modules for component-specific styling
- **Key Components**:
  - `App`: Main container
  - `TimeZoneSelector`: Interface for searching and adding time zones
  - `TimeZoneCard`: Individual time zone display with controls
  - `Timeline`: Core visualization component
  - `DatePicker`: Calendar interface
  - `OverlapIndicator`: Shows optimal meeting times
  - `SettingsPanel`: User preferences

### Backend (Optional - Can be client-side only)
- **Language**: Node.js with Express
- **Features**:
  - User authentication (optional)
  - Saved configurations storage
  - Shareable link generation

### Data Sources and Libraries
- **Time Zone Data**: [Moment Timezone](https://momentjs.com/timezone/) or [Luxon](https://moment.github.io/luxon/)
- **Location Database**: [GeoNames](https://www.geonames.org/) or similar for mapping city names to time zones
- **Visualization**: [D3.js](https://d3js.org/) for timeline visualization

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

### Smart Search Functionality
The timezone search implements a ranking algorithm:
- Assigns higher scores to exact city matches
- Considers country and timezone name matches
- Includes offset search for technical users
- Prioritizes popular business hubs in results

## Pages and Routes

### Home Page (`/`)
- Brief introduction to the tool
- Quick start time zone selector
- Sample visualization with common business centers

### Main App (`/app`)
- Full visualization interface
- All controls for time zone selection
- Timeline display

### Saved Configurations (`/saved`)
- List of user's saved time zone sets
- Quick load functionality

### Settings (`/settings`)
- User preferences
- Default working hours configuration
- UI theme selection

### Shared View (`/share/:shareId`)
- View-only version of a shared configuration
- Option to clone to editable version

## UI/UX Design Guidelines

### Color Scheme
- **Primary**: #3B82F6 (Blue)
- **Secondary**: #10B981 (Green)
- **Accent**: #8B5CF6 (Purple)
- **Background**: #F9FAFB (Light gray)
- **Text**: #1F2937 (Dark gray)
- **Working Hours**: #DBEAFE (Light blue)
- **Overlap Highlight**: #BFDBFE (Medium blue)
- **Current Time Indicator**: #EF4444 (Red)

### Typography
- **Primary Font**: Inter, sans-serif
- **Heading Size**: 1.5rem for main headings
- **Body Text**: 1rem for regular text
- **Time Display**: Monospace font for better readability of times

### Layout
- **Desktop**: Side-by-side layout with controls on left, visualization on right
- **Tablet**: Stacked layout with controls above visualization
- **Mobile**: Fully stacked layout with collapsible sections

## Implementation Phases

### Phase 1: MVP
- Basic time zone selection
- Timeline visualization with working hours
- Current time indicator
- Simple overlap detection

### Phase 2: Enhanced Features
- Customizable working hours
- Date selection
- Improved visualization with day/night indication
- Shareable links

### Phase 3: Advanced Features
- User accounts
- Saved configurations
- Meeting duration selection
- Recurring meeting analysis
- Export functionality

## Accessibility Requirements
- Keyboard navigation support
- Screen reader compatibility
- Minimum contrast ratios following WCAG 2.1 AA standards
- Alternative text-based view of time zone information

## Performance Considerations
- Limit initial bundle size by lazy loading non-essential components
- Use memoization for expensive timezone calculations
- Consider implementing service workers for offline capabilities
- Optimize for mobile performance by reducing unnecessary rendering

## Browser Compatibility
- Support for latest versions of Chrome, Firefox, Safari, and Edge
- Graceful degradation for older browsers

## Future Expansion Possibilities
- Calendar integration (Google Calendar, Outlook)
- Team management features
- Automated meeting scheduling based on availability
- Mobile app versions
- Desktop application

## Development Tools and Environment
- **Package Manager**: npm or yarn
- **Build Tool**: Vite
- **Linting**: ESLint with Airbnb configuration
- **Code Formatting**: Prettier
- **Testing Framework**: Jest with React Testing Library
- **CI/CD**: GitHub Actions

## Hosting and Deployment
- **Frontend Hosting**: Vercel or Netlify
- **Backend Hosting** (if needed): Heroku or Railway
- **Domain Strategy**: meetingtz.app or timezonemeet.io

This specification provides a comprehensive blueprint for building the Meeting Time Zone Visualizer. The application focuses on solving a specific problem well rather than attempting to be a complete scheduling solution, making it valuable for its target audience while remaining technically manageable.