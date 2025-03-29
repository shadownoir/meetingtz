# Meeting Timezone Visualizer

A powerful web application for visualizing and managing timezones across distributed teams, helping to find optimal meeting times for global collaboration.

## Features

- **Timezone Visualization**: Display multiple timezones side-by-side with a clear timeline view
- **Working Hours Display**: See when teammates are available based on their working hours
- **Time Overlap Detection**: Easily identify optimal meeting times across different timezones
- **Configuration Saving**: Save and load frequently used timezone combinations
- **User Accounts**: Secure authentication and personalized experience
- **Membership Plans**: Basic (free) and Pro ($5/month) subscription tiers with different feature sets

## Tech Stack

### Frontend
- React with TypeScript
- React Router for navigation
- Tailwind CSS for styling
- Luxon for date and timezone handling

### Backend
- Node.js with Express
- MongoDB with Mongoose for data persistence
- JWT for authentication
- bcryptjs for password security

## Getting Started

### Prerequisites
- Node.js (v14 or newer)
- MongoDB (v4.4 or newer)
- npm or yarn package manager

### Installation

1. Clone the repository
```bash
git clone https://github.com/shadownoir/meetingtz.git
cd MeetingTimezoneVisualizer
```

2. Install dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
```

3. Configure environment variables
```bash
# In the server directory
cp .env.example .env
```

4. Edit `.env` file with your MongoDB connection string and JWT secret:
```
JWT_SECRET=your_secret_key_here
PORT=5000
MONGODB_URI=mongodb://localhost:27017/meeting-timezone-visualizer
```

5. Initialize database (optional)
```bash
# In the server directory
node scripts/db-migrate.cjs
```
This will create demo accounts:
- Email: demo@example.com / Password: password123 (Basic plan)
- Email: pro@example.com / Password: password123 (Pro plan)

6. Start the application
```bash
# Start backend server (in server directory)
npm start

# In a separate terminal, start frontend (from project root)
npm start
```

The application will be available at http://localhost:3000

## Core Functionality

### Timezone Management
- Search and add timezones by city, country, or timezone name
- Customize working hours for each timezone
- Visualize all timezones on a 24-hour timeline
- See current time indicators for each timezone

### Configuration Management
- Save your commonly used timezone combinations
- Basic plan: Up to 3 saved configurations
- Pro plan: Unlimited saved configurations

### User Management
- Register and login to access your saved configurations
- Upgrade to Pro plan for advanced features
- Manage your user profile and preferences

## Project Structure

See [STRUCTURE.md](./docs/STRUCTURE.md) for detailed information about the project structure.

## Documentation

The project includes comprehensive documentation:
- [PROJECT.md](./docs/PROJECT.md) - Detailed project specifications
- [PROGRESS.md](./docs/PROGRESS.md) - Development progress tracking
- [STRUCTURE.md](./docs/STRUCTURE.md) - Project structure documentation
- [DESIGN.md](./docs/DESIGN.md) - Design principles and guidelines
- [INSTALLATION.md](./docs/INSTALLATION.md) - Detailed installation instructions

## Demo Accounts

For testing purposes, you can use the following demo accounts:

**Basic Plan User:**
- Email: demo@example.com
- Password: password123

**Pro Plan User:**
- Email: pro@example.com
- Password: password123

## License

[MIT License](LICENSE)

## Acknowledgments

- Luxon - For timezone handling
- Tailwind CSS - For modern, responsive styling
- MongoDB - For database storage
- React - For UI development
