# MeetingTZ

**Find the best meeting time across time zones, at a glance.**

MeetingTZ is a free, open-source web app that lays out several time zones side by side on one interactive timeline and highlights where everyone's working hours overlap. It is built for distributed teams, freelancers with international clients and anyone who has ever asked "what time is that for you?"

The full name used inside the app is *Meeting Time Zone Visualizer*.

> **MeetingTZ is completely free.** The Basic and Pro plans, the checkout screen and the "Upgrade to Pro" flow are an intentional demonstration of a commercial SaaS-style experience. **No payment is required or processed**, and Pro can be activated at no cost. Likewise, the testimonials on the home page are fictional placeholder content.

![MeetingTZ timeline showing four time zones, a shared working-hour overlap and a scheduled meeting](docs/screenshots/timeline.png)

## The problem

Scheduling across continents means mentally converting offsets, daylight saving changes and working hours for each person. MeetingTZ replaces that with a single visual timeline: add the places your team lives, set working hours, and see the overlap.

## Features

- **Interactive timezone timeline.** Multiple zones on a shared 24-hour timeline with a current-time indicator.
- **Working-hour overlap.** Per-zone working hours, highlighted overlap windows and suggested meeting times.
- **Timezone search.** Find zones by city, country or timezone name.
- **Meetings.** Create meetings by selecting a range on the timeline, then edit or delete them.
- **Saved configurations.** Save sets of timezones and reload them later. Basic accounts can save up to 3, Pro accounts are unlimited.
- **Accounts and settings.** Register and log in, choose time format, default working hours and weekend days, with light and dark themes.
- **Basic / Pro plans (demo).** Plan limits and a simulated upgrade flow, as described above.

## Screenshots

| Landing page | Dashboard |
|---|---|
| ![Landing page](docs/screenshots/homepage.png) | ![Dashboard](docs/screenshots/dashboard.png) |

![Dark mode](docs/screenshots/dark-mode.png)

*Screenshots use fictional demo data (a made-up user, example.com address and sample time zones).*

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, Luxon |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |

## Getting started

### Prerequisites

- Node.js 18 or newer (required by Vite 5) and npm
- A running MongoDB instance (local, Docker or MongoDB Atlas)

### 1. Install dependencies

```bash
git clone https://github.com/shadownoir/meetingtz.git
cd meetingtz

npm install              # frontend
cd server && npm install # backend
```

### 2. Start MongoDB

Use any of these:

```bash
# Docker
docker run --name mongodb -d -p 27017:27017 mongo
```

or install MongoDB Community Server locally, or create a free MongoDB Atlas cluster and copy its connection string. See [docs/INSTALLATION.md](docs/INSTALLATION.md) for details.

### 3. Configure the server

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | yes | Secret used to sign login tokens. Generate a long random value, for example `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. The server will not start without it. |
| `MONGODB_URI` | yes | MongoDB connection string, e.g. `mongodb://localhost:27017/meeting-timezone-visualizer`. |
| `PORT` | no | API port. Defaults to `5000`. |
| `NODE_ENV` | no | Only printed in the startup log. |

Use a unique, private `JWT_SECRET` for every environment. Never commit `.env`.

### 4. Run the app

```bash
# Terminal 1: API server (from server/)
npm run dev      # or: npm start

# Terminal 2: frontend (from the repository root)
npm run dev
```

Open the URL printed by Vite (by default http://localhost:5173). The Vite dev server proxies `/api` requests to `http://localhost:5000`.

### Optional: demo data

```bash
cd server
node scripts/db-migrate.cjs
```

This creates two demo accounts (`demo@example.com` for Basic and `pro@example.com` for Pro), both with the well-known password `password123`, plus sample timezone configurations. **Use this only on a local development database. Never run it against a deployed or shared database.** You can also simply register a new account in the UI.

## Production build and deployment

```bash
npm run build    # outputs the frontend to dist/
```

- The backend is a plain Node process: run `npm start` in `server/` with `JWT_SECRET`, `MONGODB_URI` and optionally `PORT` set in its environment.
- The Express server does **not** serve the frontend. Host `dist/` with any static web server and route `/api` to the backend (the frontend calls the relative path `/api`, as the Vite dev proxy does in development).
- Before exposing an instance publicly, review [Security notes](#security-notes).

More detail: [docs/INSTALLATION.md](docs/INSTALLATION.md).

## Known limitations

MeetingTZ is a portfolio project, not a production service.

- **Simulated features:** payments, billing and the Pro plan are demonstration-only. The home-page testimonials are fictional. The contact form does not send messages.
- **Not implemented:** features listed as planned in the docs (Google Calendar integration, export, team sharing, browser notifications).
- **Meetings are saved on demand:** meetings you create on the timeline are stored when you press **Update** (or **Save As New**) on the configuration, and require a saved configuration first.
- **No automated tests or CI.** The checks run during release preparation were manual (build plus a scripted browser walkthrough).
- **Minimal hardening:** see the security notes below.

## Security notes

MeetingTZ is a personal project and has not been through a formal security review. Before deploying it publicly:

- Set a strong, unique `JWT_SECRET`. Do not use the placeholder from `.env.example`.
- Do not run the demo seed script against a production database, and delete the demo accounts if they exist.
- The API currently allows requests from any origin and has no rate limiting. Consider restricting CORS and adding rate limiting and request validation in front of or inside the API.
- Serve the app over HTTPS.

## Documentation

- [docs/INSTALLATION.md](docs/INSTALLATION.md): detailed setup and deployment notes
- [docs/PROJECT.md](docs/PROJECT.md): product specification
- [docs/STRUCTURE.md](docs/STRUCTURE.md): project structure
- [docs/DESIGN.md](docs/DESIGN.md): design guidelines
- [docs/COMPONENTS.md](docs/COMPONENTS.md): component notes
- [docs/TIMELINE.md](docs/TIMELINE.md): timeline implementation details
- [docs/PROGRESS.md](docs/PROGRESS.md): development log

## License

MeetingTZ is released under the [MIT License](LICENSE). Copyright (c) 2025 ShadowNoir.

The footer of the app credits NaabStore for design. That credit is kept as originally written.

## Acknowledgments

Built with [React](https://react.dev), [Vite](https://vitejs.dev), [Tailwind CSS](https://tailwindcss.com), [Luxon](https://moment.github.io/luxon/), [Express](https://expressjs.com) and [MongoDB](https://www.mongodb.com).

---

Developed by [ShadowNoir](https://github.com/shadownoir).
