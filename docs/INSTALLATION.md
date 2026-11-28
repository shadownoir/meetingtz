# MeetingTZ - Installation Guide

This guide covers running MeetingTZ locally and building it for deployment. MeetingTZ is free and open source; the Pro plan and checkout screens are an intentional demonstration and no payment is processed.

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (required by Vite 5) and npm
- MongoDB: a local installation, Docker, or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

## 1. Clone and install

```bash
git clone https://github.com/shadownoir/meetingtz.git
cd meetingtz

npm install              # frontend (repository root)
cd server && npm install # backend
cd ..
```

## 2. Set up MongoDB

### Local installation
Install MongoDB Community Server from the [official website](https://www.mongodb.com/try/download/community). It will listen on `mongodb://localhost:27017`. The database `meeting-timezone-visualizer` is created automatically on first use.

### Docker
```bash
docker run --name mongodb -d -p 27017:27017 mongo
```

### MongoDB Atlas
1. Create a free cluster, a database user and allow your IP address under Network Access.
2. Use "Connect" > "Drivers" to get the connection string, which looks like
   `mongodb+srv://<username>:<password>@<cluster-host>/<dbname>`.
3. Use that string as `MONGODB_URI`, with `meeting-timezone-visualizer` as the database name.

## 3. Configure environment variables

Only the server reads environment variables.

```bash
cd server
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | yes | Secret used to sign login tokens. The server exits at startup if it is missing. Generate a long random value: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `MONGODB_URI` | yes | MongoDB connection string. |
| `PORT` | no | API port, default `5000`. |
| `NODE_ENV` | no | Only printed in the startup log. |

Use a different, private `JWT_SECRET` for each environment and never commit `server/.env`. The value in `.env.example` is only a placeholder.

The frontend has no environment variables: it calls the relative path `/api`.

## 4. Optional: demo data

```bash
cd server
node scripts/db-migrate.cjs
```

Creates two demo accounts, `demo@example.com` (Basic) and `pro@example.com` (Pro), both using the publicly documented password `password123`, plus sample timezone configurations. **Use only on a local development database. Never run this against a shared or production database.** If the accounts already exist somewhere public, delete them.

Other helper scripts live in `server/scripts/` (connection checks, settings and weekend-days migrations, dashboard activity seeding). Read a script before running it; some are older CommonJS scripts that may not run unmodified in this ESM package.

## 5. Start the application

```bash
# Terminal 1 - API (from server/)
npm run dev      # nodemon, or: npm start

# Terminal 2 - frontend (from the repository root)
npm run dev
```

Open the URL Vite prints (default http://localhost:5173). The Vite dev server proxies `/api` to `http://localhost:5000`. Register an account to try the app.

## Production build

```bash
npm run build    # type-checks and writes the frontend to dist/
```

- Run the backend with `npm start` in `server/`, with `JWT_SECRET`, `MONGODB_URI` and optionally `PORT` set in the process environment.
- The Express server does not serve the frontend. Host `dist/` on a static web server and route `/api` to the backend, because the frontend uses the relative `/api` path.
- Serve over HTTPS.
- Before going public: use a strong unique `JWT_SECRET`, do not seed the demo accounts, and consider restricting CORS (currently open to all origins) and adding rate limiting.

## Troubleshooting

- **Server exits immediately:** check that `server/.env` exists and sets `JWT_SECRET` and `MONGODB_URI`.
- **MongoDB connection error:** make sure MongoDB is running (`docker ps` for Docker) and the connection string is correct. For Atlas, check IP access and credentials.
- **Frontend cannot reach the API:** make sure the backend is running on port 5000 (or update the proxy target in `vite.config.ts`), and check the browser console.
- **Port already in use:** change `PORT` in `server/.env`, and the proxy target in `vite.config.ts` to match.
- **Login problems:** log out and back in; tokens expire after one day.
