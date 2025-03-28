# Meeting Timezone Visualizer - Project Structure

## Directory Structure

```
MeetingTimezoneVisualizer/
├── docs/                         # Documentation files
│   ├── PROJECT.md                # Project specification and requirements
│   ├── PROGRESS.md               # Progress tracking
│   ├── STRUCTURE.md              # Project structure documentation (this file)
│   ├── DESIGN.md                 # Design guidelines and decisions
│   └── INSTALLATION.md           # Installation and setup instructions
│
├── server/                       # Backend server
│   ├── config/                   # Server configuration
│   │   └── db.js                 # MongoDB connection setup
│   ├── data/                     # Legacy data storage (deprecated)
│   │   └── users.js              # Legacy user data store
│   ├── middleware/               # Express middleware
│   │   └── auth.js               # Authentication middleware
│   ├── models/                   # MongoDB data models
│   │   ├── User.js               # User model schema
│   │   └── TimezoneConfig.js     # Timezone configuration schema
│   ├── routes/                   # API endpoints
│   │   ├── auth.js               # Authentication routes (register, login)
│   │   ├── user.js               # User-related routes
│   │   └── timezone.js           # Timezone configuration routes
│   ├── .env                      # Server environment variables
│   ├── .env.example              # Example environment variables
│   ├── index.js                  # Main server file
│   └── package.json              # Server dependencies
│
├── src/                          # Frontend source code
│   ├── components/               # Reusable UI components
│   │   ├── Layout.tsx            # Main application layout
│   │   ├── ProtectedRoute.tsx    # Route guard for authenticated routes
│   │   └── timezone/             # Timezone-specific components
│   │       ├── TimezoneSearch.tsx # Timezone search and selection
│   │       ├── TimezoneCard.tsx  # Individual timezone display
│   │       ├── TimezoneTimeline.tsx # Timeline visualization
│   │       ├── DatePicker.tsx    # Date selection component
│   │       └── TimezoneManager.tsx # Overall timezone management
│   ├── context/                  # React context providers
│   │   └── AuthContext.tsx       # Authentication state management
│   ├── pages/                    # Application pages
│   │   ├── HomePage.tsx          # Landing page
│   │   ├── ContactPage.tsx       # Contact form page
│   │   ├── LoginPage.tsx         # User login page
│   │   ├── RegisterPage.tsx      # User registration page
│   │   └── DashboardPage.tsx     # User dashboard (protected)
│   ├── services/                 # API and utility services
│   │   └── api.ts                # API service for backend communication
│   ├── App.tsx                   # Main application component
│   ├── main.tsx                  # Application entry point
│   └── index.css                 # Global styles and Tailwind imports
│
├── .env                          # Environment variables
├── index.html                    # HTML entry point
├── package.json                  # Frontend dependencies
├── postcss.config.js             # PostCSS configuration
├── tailwind.config.js            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── tsconfig.node.json            # TypeScript configuration for Node.js
└── vite.config.ts                # Vite bundler configuration
```

## Technology Stack

### Frontend
- **Framework**: React with TypeScript
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **State Management**: React Context API
- **Date/Time**: Luxon library for timezone handling

### Backend
- **Framework**: Express.js (Node.js)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Database**: MongoDB with Mongoose ORM
- **Environment**: dotenv for configuration management

## Main Application Flow

1. User visits the homepage
2. User can register a new account or log in to an existing account
3. After authentication, user is redirected to the dashboard
4. Dashboard provides access to timezone management functionality
5. Protected routes are only accessible to authenticated users
6. Authentication state is managed via Context API and persisted in localStorage
7. User data and timezone configurations are stored in MongoDB

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate a user and return a token

### User
- `GET /api/user/profile` - Get the authenticated user's profile information
- `PUT /api/user/profile` - Update user profile information
- `POST /api/user/upgrade-to-pro` - Upgrade user to Pro membership plan

### Timezone
- `GET /api/timezone` - Get all timezone configurations for the authenticated user
- `GET /api/timezone/:id` - Get a specific timezone configuration by ID
- `POST /api/timezone` - Create a new timezone configuration
- `PUT /api/timezone/:id` - Update an existing timezone configuration
- `DELETE /api/timezone/:id` - Delete a timezone configuration

## Membership Model

The application implements a two-tier membership model:

### Basic (Free)
- Core timezone visualization features
- Limited to 3 saved timezone configurations

### Pro ($5/month)
- All basic features
- Unlimited saved configurations
- Access to premium features (export, sharing, etc.)
- Future integration with Google Calendar