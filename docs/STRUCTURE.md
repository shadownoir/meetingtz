# Meeting Timezone Visualizer - Project Structure

## Directory Structure

```
MeetingTimezoneVisualizer/
├── docs/                         # Documentation files
│   ├── PROJECT.md                # Project specification and requirements
│   ├── PROGRESS.md               # Progress tracking
│   ├── STRUCTURE.md              # Project structure documentation (this file)
│   └── DESIGN.md                 # Design guidelines and decisions
│
├── server/                       # Backend server
│   ├── data/                     # In-memory data storage
│   │   └── users.js              # User data store
│   ├── middleware/               # Express middleware
│   │   └── auth.js               # Authentication middleware
│   ├── routes/                   # API endpoints
│   │   ├── auth.js               # Authentication routes (register, login)
│   │   └── user.js               # User-related routes
│   ├── index.js                  # Main server file
│   └── package.json              # Server dependencies
│
├── src/                          # Frontend source code
│   ├── components/               # Reusable UI components
│   │   ├── Layout.tsx            # Main application layout
│   │   └── ProtectedRoute.tsx    # Route guard for authenticated routes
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
- **Date/Time**: Luxon library

### Backend
- **Framework**: Express.js (Node.js)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Database**: In-memory data store (for demonstration)

## Main Application Flow

1. User visits the homepage
2. User can register a new account or log in to an existing account
3. After authentication, user is redirected to the dashboard
4. Protected routes are only accessible to authenticated users
5. Authentication state is managed via Context API and persisted in localStorage

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate a user and return a token

### User
- `GET /api/user/profile` - Get the authenticated user's profile information

## Future Structure Additions
- Timezone selection and management components
- Visualization components
- Date selection utilities
- Working hours customization
- Saved configurations