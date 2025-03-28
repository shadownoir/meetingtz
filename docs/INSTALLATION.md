# Meeting Timezone Visualizer - Installation Guide

This guide will walk you through the process of setting up the Meeting Timezone Visualizer application on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14.0.0 or higher)
- [npm](https://www.npmjs.com/) (v6.0.0 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 or higher)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd MeetingTimezoneVisualizer
```

### 2. Install Dependencies

#### Backend Dependencies
```bash
cd server
npm install
```

#### Frontend Dependencies
```bash
cd ..  # Return to root directory
npm install
```

### 3. Set Up MongoDB

#### Option 1: Local MongoDB Installation

1. Download and install MongoDB Community Server from the [official website](https://www.mongodb.com/try/download/community)
2. During installation, select "Install MongoDB as a Service" to ensure it runs automatically
3. After installation, MongoDB will be available at `mongodb://localhost:27017`

#### Option 2: MongoDB Atlas (Cloud Service)

1. Create a free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Set up a free tier cluster
3. Create a database user with read/write privileges
4. Whitelist your IP address in the Network Access settings
5. Get your connection string by clicking "Connect" > "Connect your application"
6. Copy the connection string which will look like: 
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbname>
   ```

#### Option 3: Using Docker

If you have Docker installed, you can run MongoDB in a container:

```bash
docker run --name mongodb -d -p 27017:27017 mongo
```

### 4. Configure Environment Variables

Create a `.env` file in the server directory:

```bash
cd server
cp .env.example .env
```

Edit the `.env` file with your configuration:
```
JWT_SECRET=your_secret_key_here
PORT=5000
MONGODB_URI=mongodb://localhost:27017/meeting-timezone-visualizer
```

If you're using MongoDB Atlas, replace the MONGODB_URI with your Atlas connection string.

### 5. Start the Application

#### Start the Backend Server
```bash
cd server
npm start
```

The server will run on http://localhost:5000

#### Start the Frontend Development Server
In a new terminal window:
```bash
# From the root directory
npm start
```

The application will be available at http://localhost:3000

## Verify Installation

1. Open your browser and navigate to http://localhost:3000
2. You should see the Meeting Timezone Visualizer landing page
3. Register a new account to test the authentication flow
4. After logging in, you should be able to access the dashboard and use the timezone features

## Troubleshooting

### MongoDB Connection Issues

If you encounter problems connecting to MongoDB:

1. Verify MongoDB is running:
   ```bash
   # For local installations
   mongod --version
   
   # For Docker installations
   docker ps
   ```

2. Check the MongoDB connection string in your `.env` file

3. If using MongoDB Atlas, ensure your IP address is whitelisted and credentials are correct

### Other Common Issues

- If the server fails to start, check for port conflicts on 5000
- If dependencies are missing, run `npm install` in both the root and server directories
- For any server errors, check the console logs for detailed information

## Development Setup

For active development, you may want to use nodemon for backend development:

```bash
cd server
npm install -g nodemon
nodemon index.js
```

This will automatically restart the server when changes are detected.

## Need Help?

If you encounter any issues during installation, please create an issue in the GitHub repository or contact the development team for assistance.
