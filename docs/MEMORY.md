# Project Memory File

## Important Project Documents
- **PROJECT.md** - Details about application, this file is over 200 lines
- **PROGRESS.md** - Progress tracking for completed implementation tasks, analyze this file to avoid duplicating work
- **STRUCTURE.md** - Folder and project structure with infrastructure properties in detail
- **DESIGN.md** - All design-related specifications and guidelines for maintaining design consistency
- **INSTALLATION.md** - Complete installation instructions for the website
- **COMPONENTS.md** - Everything is component any new element you designed name it and place it in side this document to be aware what components you have. to not recreate them.

## Project Overview
The Meeting Timezone Visualizer is a web application built with React, TypeScript, and Tailwind CSS on the frontend, with a Node.js/Express backend for authentication and data persistence.

### Key Features
- Authentication system with JWT tokens
- Protected dashboard accessible only to logged-in users
- Homepage with responsive design
- Contact page with form functionality
- Timezone selection and visualization tools
- User settings with theme and working hours preferences
- Configuration saving and management with MongoDB
- Membership tiers (Basic vs Pro) with feature gating

### Frontend Architecture
- React with TypeScript
- React Router for navigation
- Tailwind CSS for styling with dark mode support
- Context-based state management

### Backend Architecture
- Express.js API
- MongoDB database for persistence
- JWT authentication
- RESTful API endpoints

## Recent Implementations

### Dark Mode Support
- Successfully implemented dark mode across the entire application
- Homepage fully supports dark mode with proper styling for all elements (hero section, features, etc.)
- Dashboard elements fully support dark mode including the Pro features section
- Consistent dark mode styling using Tailwind CSS classes like dark:bg-card-dark and dark:text-text-primary-dark
- All UI components follow the established design system with proper color contrast in dark mode
- Interactive elements (buttons, cards) have appropriate hover states in dark mode

### Database Persistence
- User settings (time format, working hours, weekend days) are stored in MongoDB instead of localStorage
- Settings changes take effect immediately across the application
- New timezones automatically use default working hours from settings
- Weekend days from settings are used for timeline visualization
- All settings are properly loaded from the database on application start

### Timezone Management Updates
- Fixed delete functionality to immediately update UI without page refresh
- Added proper confirmation dialogs for save and delete actions
- Implemented "Create or Mark Favorite" button in the Favorites tab
- Added hash-based navigation between dashboard tabs
- Enhanced favorites management UI with consistent icon buttons

## Technical Notes
- API endpoints for timezone configurations are at `/api/timezone`
- User settings API endpoints are at `/api/user/settings`
- MongoDB connection is configured via `MONGODB_URI` in the .env file
- JWT is used for authentication and authorization
- Modals are used for confirmation dialogs and editing configuration names
- Node.js server required for running the application