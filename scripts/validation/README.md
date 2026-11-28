# Browser validation scripts

Manual Playwright scripts used to check MeetingTZ before release. They are **not** an automated test suite and are not part of `npm test` or CI.

**They create fictional users and data in whatever database the running API uses. Run them only against a throw-away local database** (for example a separate `mongod` on another port), never against a shared or production database.

## Setup

These scripts need `playwright-core` and a local Chrome (or Edge via `PW_CHANNEL=msedge`). It is intentionally not a project dependency. Install it without saving it to `package.json`:

```bash
npm install --no-save playwright-core
```

Then run a script from the repository root, e.g. `node scripts/validation/walkthrough.mjs`.

Start the stack first, against the throw-away database:

```bash
# terminal 1: API (from server/)
JWT_SECRET=<random> MONGODB_URI=mongodb://127.0.0.1:27018/meetingtz_validation RATE_LIMIT_DISABLED=true npm start
# terminal 2: frontend (repository root)
npm run dev
```

Environment variables used by the scripts:

| Variable | Default | Purpose |
|---|---|---|
| `MEETINGTZ_URL` | `http://127.0.0.1:5173` | Frontend URL (the Vite dev server proxies `/api`) |
| `PW_CHANNEL` | `chrome` | Playwright browser channel (`chrome`, `msedge`) |
| `SCREENSHOT_DIR` | `docs/screenshots/` next to this folder | Where `screenshots.mjs` writes images |

## Scripts

| Script | What it checks |
|---|---|
| `walkthrough.mjs` | Home page and navigation, register / login / logout, wrong password, duplicate registration, timezone add / remove, working-hour edit, timeline and overlap, saved configuration, dashboard, settings and dark mode, profile, simulated Pro upgrade, Basic plan limit |
| `meetings.mjs` | Meeting create by dragging on the timeline, save with **Update**, API persistence, reload and load, view and delete, 3-configuration Basic limit |
| `responsive.mjs` | Desktop (1440 x 900) and mobile (390 x 844) layouts: horizontal overflow, key elements visible, screenshots of problems |
| `screenshots.mjs` | Regenerates the four README screenshots with fictional demo data |

The API-level security checks live in `server/scripts/security-smoke.mjs`.
