# Meeting Timezone Visualizer - Project Structure

## Directory Structure

```
MeetingTimezoneVisualizer/
├── docs/                         # Documentation files
│   ├── PROJECT.md                # Project specification and requirements
│   ├── PROGRESS.md               # Progress tracking
│   ├── STRUCTURE.md              # Project structure documentation (this file)
│   ├── DESIGN.md                 # Design guidelines and decisions
│   ├── INSTALLATION.md           # Installation and setup instructions
│   ├── COMPONENTS.md             # Component documentation
│   └── TIMELINE.md               # Timezone timeline implementation details
│
├── server/                       # Backend server
│   ├── config/                   # Server configuration
│   │   └── db.js                 # MongoDB connection setup
│   ├── data/                     # Legacy data storage (deprecated)
│   │   └── users.js              # Legacy user data store
│   ├── middleware/               # Express middleware
│   │   ├── auth.js               # Authentication middleware
│   │   └── activity.js           # User activity tracking middleware
│   ├── models/                   # MongoDB data models
│   │   ├── User.js               # User model schema
│   │   ├── TimezoneConfig.js     # Timezone configuration schema
│   │   ├── UserSettings.js       # User settings schema
│   │   └── UserActivity.js       # User activity tracking schema
│   ├── routes/                   # API endpoints
│   │   ├── auth.js               # Authentication routes (register, login)
│   │   ├── user.js               # User-related routes
│   │   ├── settings.js           # User settings routes
│   │   ├── timezone.js           # Timezone configuration routes
│   │   └── dashboard.js          # Dashboard statistics routes
│   ├── .env                      # Server environment variables
│   ├── .env.example              # Example environment variables
│   ├── index.js                  # Main server file
│   └── package.json              # Server dependencies
│
├── src/                          # Frontend source code
│   ├── components/               # Reusable UI components
│   │   ├── Layout.tsx            # Main application layout
│   │   ├── ProtectedRoute.tsx    # Route guard for authenticated routes
│   │   ├── shared/               # Shared components
│   │   │   ├── ConfirmationDialog.tsx # Reusable confirmation dialog
│   │   │   └── Modal.tsx         # Reusable modal component
│   │   ├── settings/             # Settings components
│   │   │   └── SettingsForm.tsx  # Settings form component
│   │   └── timezone/             # Timezone-specific components
│   │       ├── TimezoneSearch.tsx # Timezone search and selection
│   │       ├── TimezoneCard.tsx  # Individual timezone display
│   │       ├── TimezoneTimeline.tsx # Timeline visualization
│   │       ├── DatePicker.tsx    # Date selection component
│   │       ├── TimezoneManager.tsx # Overall timezone management
│   │       ├── FavoriteTimezones.tsx # Saved configurations management
│   │       └── EditConfigNameModal.tsx # Modal for editing config names
│   ├── context/                  # React context providers
│   │   ├── AuthContext.tsx       # Authentication state management
│   │   └── SettingsContext.tsx   # User settings management
│   ├── data/                     # Static data and types
│   │   └── timezones.ts          # Timezone data and interfaces
│   ├── hooks/                    # Custom React hooks
│   │   └── useLocalStorage.ts    # Local storage hook
│   ├── pages/                    # Application pages
│   │   ├── HomePage.tsx          # Landing page
│   │   ├── ContactPage.tsx       # Contact form page
│   │   ├── LoginPage.tsx         # User login page
│   │   ├── RegisterPage.tsx      # User registration page
│   │   ├── DashboardPage.tsx     # User dashboard (protected)
│   │   ├── SettingsPage.tsx      # User settings page
│   │   ├── FavoritesPage.tsx     # Saved timezone configurations page
│   │   └── AboutPage.tsx         # About page with info
│   ├── services/                 # API and utility services
│   │   ├── api.ts                # API service for backend communication
│   │   ├── authService.ts        # Authentication service
│   │   ├── settingsService.ts    # Settings service
│   │   └── timezoneService.ts    # Timezone utilities and calculations
│   ├── styles/                   # Global styles
│   │   └── tailwind.css          # Custom Tailwind styles
│   ├── types/                    # TypeScript type definitions
│   │   └── index.ts              # Global type definitions
│   ├── utils/                    # Utility functions
│   │   ├── dateUtils.ts          # Date and time utilities
│   │   └── formatUtils.ts        # Text formatting utilities
│   ├── App.tsx                   # Main application component
│   ├── main.tsx                  # Application entry point
│   └── index.css                 # Global styles and Tailwind imports
│
├── public/                       # Static public files
│   ├── images/                   # Image assets
│   ├── favicon.ico               # Site favicon
│   └── index.html                # HTML entry point
│
├── .env                          # Environment variables
├── package.json                  # Frontend dependencies
├── postcss.config.js             # PostCSS configuration
├── tailwind.config.js            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── tsconfig.node.json            # TypeScript configuration for Node.js
└── vite.config.ts                # Vite bundler configuration
```

## Technology Stack

### Frontend
- **Framework**: React 18.2 with TypeScript 5.0+
- **Routing**: React Router v6
- **Styling**: Tailwind CSS 3.3 with custom configuration
- **Build Tool**: Vite 4.3
- **State Management**: React Context API
- **Date/Time**: Luxon library for timezone handling
- **Form Handling**: React Hook Form
- **Modals & Dialogs**: Custom components with Tailwind styling

### Backend
- **Framework**: Express.js 4.18 (Node.js)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs 2.4
- **Database**: MongoDB with Mongoose 7.0+ ORM
- **Environment**: dotenv for configuration management
- **Middleware**: Custom middleware for authentication and logging

## Main Application Flow

1. User visits the homepage
2. User can register a new account or log in to an existing account
3. After authentication, user is redirected to the dashboard
4. Dashboard provides access to timezone management functionality
5. Users can add timezones, customize working hours, and view the timeline
6. Interactive timeline allows creating meetings via drag-and-drop
7. Pro users can save unlimited timezone configurations
8. Settings page allows customizing preferences (time format, dark mode, etc.)
9. Protected routes are only accessible to authenticated users
10. Authentication state is managed via Context API and persisted in localStorage
11. User data, timezone configurations, and settings are stored in MongoDB

## Data Models

### User
- **id**: MongoDB ObjectId
- **name**: String (required)
- **email**: String (required, unique)
- **password**: String (hashed, required)
- **membershipPlan**: String (enum: 'basic', 'pro')
- **createdAt**: Date
- **updatedAt**: Date

### TimezoneConfig
- **id**: MongoDB ObjectId
- **name**: String (required)
- **user**: Reference to User model
- **timezones**: Array of timezone objects
  - **id**: String
  - **name**: String
  - **city**: String
  - **country**: String
  - **offset**: String
  - **offsetMinutes**: Number
  - **workingHoursStart**: String
  - **workingHoursEnd**: String
  - **identifier**: String (IANA identifier)
- **isDefault**: Boolean
- **createdAt**: Date
- **updatedAt**: Date

### UserSettings
- **id**: MongoDB ObjectId
- **user**: Reference to User model
- **timeFormat**: String (enum: '12h', '24h')
- **theme**: String (enum: 'light', 'dark', 'system')
- **defaultStartTime**: String (format: 'HH:MM')
- **defaultEndTime**: String (format: 'HH:MM')
- **weekendDays**: Array of Numbers (0-6, where 0 is Sunday)
- **createdAt**: Date
- **updatedAt**: Date

### UserActivity
- **id**: MongoDB ObjectId
- **user**: Reference to User model
- **activityType**: String (enum: 'login', 'register', 'configuration_save', etc.)
- **metadata**: Object (additional data about the activity)
- **timestamp**: Date

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate a user and return a token
- `GET /api/auth/user` - Get the current authenticated user

### User
- `GET /api/user/profile` - Get the authenticated user's profile information
- `PUT /api/user/profile` - Update user profile information
- `POST /api/user/upgrade-to-pro` - Upgrade user to Pro membership plan

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update user settings

### Timezone
- `GET /api/timezone` - Get all timezone configurations for the authenticated user
- `GET /api/timezone/:id` - Get a specific timezone configuration by ID
- `POST /api/timezone` - Create a new timezone configuration
- `PUT /api/timezone/:id` - Update an existing timezone configuration
- `DELETE /api/timezone/:id` - Delete a timezone configuration

### Dashboard
- `GET /api/dashboard/stats` - Get user activity statistics for dashboard

## Component Architecture

### Main Components
- **Layout** - Main application layout with header and footer
- **ProtectedRoute** - Route guard for authenticated routes
- **TimezoneManager** - Main timezone management component
- **TimezoneTimeline** - Visualization component for timezones
- **TimezoneSearch** - Search component for finding and adding timezones
- **TimezoneCard** - Card component for displaying timezone information
- **SettingsForm** - Form for managing user settings

### Context Providers
- **AuthContext** - Authentication state management
- **SettingsContext** - User settings management

## Membership Model

The application implements a two-tier membership model:

### Basic (Free)
- Core timezone visualization features
- Limited to 3 saved timezone configurations
- All essential functionality

### Pro ($5/month)
- All basic features
- Unlimited saved configurations
- Access to premium features (coming soon):
  - Export options
  - Google Calendar integration
  - Team sharing
  - Recurring meeting analysis
  
## Roadmap

The project is being developed in phases:

1. Core timezone visualization (completed)
2. User authentication and settings (completed)
3. Meeting scheduling functionality (completed)
4. Advanced features and integrations (in progress)
5. Team collaboration features (planned)

See `PROGRESS.md` for a detailed progress tracker.