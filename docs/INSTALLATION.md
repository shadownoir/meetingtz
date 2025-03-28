# Meeting Timezone Visualizer - Installation Guide

This guide will walk you through the process of setting up the Meeting Timezone Visualizer application on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v16.0.0 or higher)
- [npm](https://www.npmjs.com/) (v8.0.0 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v5.0 or higher)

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
4. Create a database named `meeting-timezone-visualizer`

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
7. Replace `<dbname>` with `meeting-timezone-visualizer`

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
JWT_EXPIRES_IN=7d
PORT=5000
MONGODB_URI=mongodb://localhost:27017/meeting-timezone-visualizer
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

Create a `.env` file in the root directory for the frontend:
```bash
cd ..  # Return to root directory
cp .env.example .env
```

Edit the frontend `.env` file:
```
VITE_API_URL=http://localhost:5000/api
```

If you're using MongoDB Atlas, replace the MONGODB_URI with your Atlas connection string.

### 5. Initialize Database (Optional)

To populate the database with sample data:

```bash
cd server
npm run seed
```

This will create:
- Sample user accounts
- Demo timezone configurations
- Default settings

Sample login credentials:
- Email: `demo@example.com`
- Password: `password123`

### 6. Start the Application

#### Start the Backend Server
```bash
cd server
npm run dev
```

The server will run on http://localhost:5000 with hot reloading enabled.

#### Start the Frontend Development Server
In a new terminal window:
```bash
# From the root directory
npm run dev
```

The application will be available at http://localhost:3000 with Vite's hot module replacement.

## Verify Installation

1. Open your browser and navigate to http://localhost:3000
2. You should see the Meeting Timezone Visualizer landing page
3. Register a new account to test the authentication flow
4. After logging in, you should be able to access the dashboard and use the timezone features

## Build for Production

### Build the Frontend
```bash
# From the root directory
npm run build
```

This creates a `dist` directory with optimized production assets.

### Prepare the Backend
```bash
cd server
npm run build
```

### Environment Configuration for Production
Update the `.env` files for production:

Server `.env`:
```
JWT_SECRET=your_secure_secret_key
JWT_EXPIRES_IN=7d
PORT=5000
MONGODB_URI=your_production_mongodb_uri
NODE_ENV=production
CORS_ORIGIN=https://your-production-domain.com
```

Frontend `.env`:
```
VITE_API_URL=https://your-api-domain.com/api
```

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

4. Try connecting using MongoDB Compass to verify database access

### JWT Token Issues

If authentication isn't working:

1. Check that the JWT_SECRET is set correctly in the server's `.env` file
2. Verify that the token is being stored correctly in localStorage
3. Check browser console for any errors related to token processing

### API Connection Problems

If the frontend can't connect to the backend:

1. Ensure the backend server is running
2. Check that CORS is configured correctly in the server
3. Verify the VITE_API_URL in the frontend .env file is correct
4. Check browser console for CORS or connection errors

### Other Common Issues

- If the server fails to start, check for port conflicts on 5000
- If dependencies are missing, run `npm install` in both the root and server directories
- For any server errors, check the console logs for detailed information
- If timezone data isn't loading, verify MongoDB connection and seed data

## Development Setup

For active development:

### Backend Development with Nodemon
```bash
cd server
npm run dev
```

### Frontend Development with Vite
```bash
# From root directory
npm run dev
```

### Linting
```bash
# Frontend linting
npm run lint

# Backend linting
cd server
npm run lint
```

## Need Help?

If you encounter any issues during installation, please:

1. Check the issues section in the GitHub repository
2. Review the troubleshooting steps above
3. Consult the MongoDB and Node.js documentation for specific errors
4. Create an issue in the GitHub repository with detailed error information

## Additional Resources

- [React Documentation](https://reactjs.org/docs/getting-started.html)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Documentation](https://expressjs.com/)
