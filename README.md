## Overview

A full-stack RSS server and reader. Users register, sign in and add RSS feeds; the API fetches and parses them, tracks each feed's health, and serves the content to a fast-to-scan, accessible frontend with light and dark themes. The project also models an **RSS-to-LMS workflow**: how content is sourced, parsed, tagged and published into course modules.

## Features

**Frontend**

- Component-based Next.js (App Router) UI with header, tab bar, footer and an About page
- Kebab/hamburger slide-over menu (About, Settings) with a compact-navigation option
- Light/dark theme saved to `localStorage` and a cookie, applied before first paint to avoid flashing
- Breadcrumbs, dynamic feed detail pages and expandable feed cards for quick scanning
- Interactive RSS-to-LMS workflow view (source, ingest, tag, publish)
- Keyboard navigation, visible focus states, skip link and reduced-motion support

**Backend**

- Prisma schema for users, posts, feeds, clients and request logs
- Cookie-based JWT authentication with `USER` and `ADMIN` roles
- RSS fetching and parsing with `rss-parser`, with per-feed health status (`UP`, `DOWN`, `UNKNOWN`), last-checked time and last error
- Preset feeds plus user-added feeds; each user's last viewed feed is remembered
- Per-client and per-feed request logging
- Monitoring endpoints: `GET /health` and `GET /count` (number of client requests served)
-

## Architecture

```
app/api/
├── lib/               # Shared infrastructure
│   ├── prisma.ts        Prisma Client singleton
│   ├── cors.ts           CORS header helper
│   ├── cookies.ts        Auth cookie set/clear helpers
│   ├── validation.ts     Zod schemas (single source of truth for request shapes)
│   ├── errors.ts          Centralized error handling (Zod, Prisma, custom errors)
│   ├── requestLogger.ts  Wraps routes to log every request to RequestLog
│   ├── clientId.ts        Anonymous client cookie for RSS traffic tracking
│   └── feedHealth.ts      Feed health-check loop + preset feed seeding
├── services/           # Business logic layer (routes call these, not Prisma directly)
│   ├── post.services.ts
│   ├── user.service.ts
│   └── feed.service.ts
├── auth/                # Register, login, logout, me, last-viewed-feed
├── posts/               # Post CRUD
├── admin/users/         # Admin-only user management
├── feeds/                # RSS feed list/add/delete
├── rss/                  # RSS feed content fetch
├── dashboard/summary/   # Aggregated monitoring metrics
├── health/               # Liveness/DB connectivity check
├── stats/                 # User/post counts
└── count/                 # Total request counts
```

## Tech stack

| Layer       | Technology                                 |
| ----------- | ------------------------------------------ |
| Frontend    | Next.js, React, TypeScript, Tailwind CSS   |
| Backend API | Next.js 16 (route handlers), TypeScript    |
| Database    | SQLite via Prisma ORM                      |
| Auth        | JWT in a cookie, bcryptjs password hashing |
| RSS         | rss-parser                                 |
| Packaging   | Docker, Docker Compose                     |

## Getting started

### Prerequisites

- Docker and Docker Compose, **or** Node.js 20+ for local development

### Run with Docker

```bash
git clone https://github.com/<your-username>/rss-blog-app.git
cd rss-blog-app

cp .env.example .env        # then edit .env (set JWT_SECRET at minimum)
docker compose up --build
```

| Service  | Default URL           |
| -------- | --------------------- |
| Frontend | http://localhost      |
| API      | http://localhost:3000 |

On startup the API container runs `prisma migrate deploy`, which creates the SQLite database from the committed migrations. Stop with `docker compose down`.

> `NEXT_PUBLIC_API_URL` is baked into the frontend at build time. If you change it, rebuild with `docker compose up --build`.

### Run locally without Docker

Both apps default to port 3000, so run the API on a different port.

```bash
# Terminal 1: API
cd backend/api
cp ../.env.example .env     # set DATABASE_URL=file:./credsdb.db and JWT_SECRET
npm install
npx prisma migrate dev
npm run dev -- -p 4000

# Terminal 2: frontend
cd frontend
cp .env.example .env.local  # set NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

The frontend is then at http://localhost:3000.

## Environment variables

**Root `.env` (used by Docker Compose)**

| Variable                     | Description                                          | Default                 |
| ---------------------------- | ---------------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL`        | URL the **browser** uses to reach the API            | `http://localhost:3000` |
| `FRONTEND_URL`               | URL the frontend is served from (CORS and cookies)   | `http://localhost`      |
| `JWT_SECRET`                 | Secret used to sign tokens. **Required**, no default | none                    |
| `COOKIE_SECURE`              | Set `true` once served over HTTPS                    | `false`                 |
| `FRONTEND_PORT` / `API_PORT` | Host port overrides                                  | `80` / `3000`           |

**API-only**
| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | SQLite path. Set by Compose in Docker | `file:/app/prisma/credsdb.db` |

> Never commit `.env`, `.env.local` or the `.db` file. Only the `.env.example` files are tracked.

## Data model

```mermaid
erDiagram
    User ||--o{ Post : writes
    Feed |o--o{ User : "last viewed by"
    Feed ||--o{ FeedRequestLog : receives
    Client ||--o{ FeedRequestLog : makes
```

| Model              | Purpose                                            | Key fields                                                                                     |
| ------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **User**           | Accounts                                           | `username`, `email`, `password` (hashed), `role` (`USER` / `ADMIN`), `lastViewedFeedId`        |
| **Post**           | Blog posts written by users                        | `title`, `slug`, `description`, `content`, `imageUrl`, `published`, `authorId`                 |
| **Feed**           | RSS sources                                        | `url`, `title`, `isPreset`, `status` (`UP` / `DOWN` / `UNKNOWN`), `lastCheckedAt`, `lastError` |
| **Client**         | Anonymous API clients, identified by id            | `firstSeenAt`, `lastSeenAt`                                                                    |
| **FeedRequestLog** | One row per feed request                           | `feedId`, `clientId`, `statusCode`, `success`, `createdAt`                                     |
| **RequestLog**     | One row per API request, used for usage monitoring | `method`, `path`, `statusCode`, `createdAt`                                                    |

## API Endpoints

### Auth

| Method | Path                  | Auth     | Description                      |
| ------ | --------------------- | -------- | -------------------------------- |
| POST   | `/api/auth/register`  | —        | Create an account                |
| POST   | `/api/auth/login`     | —        | Log in, sets `auth_token` cookie |
| POST   | `/api/auth/logout`    | —        | Clears `auth_token` cookie       |
| GET    | `/api/auth/me`        | required | Current authenticated user       |
| PUT    | `/api/auth/last-feed` | required | Save the user's last-viewed feed |

### Posts

| Method | Path             | Auth           | Description          |
| ------ | ---------------- | -------------- | -------------------- |
| GET    | `/api/posts`     | —              | List published posts |
| POST   | `/api/posts`     | required       | Create a post        |
| GET    | `/api/posts/:id` | —              | Get a single post    |
| PUT    | `/api/posts/:id` | owner or admin | Update a post        |
| DELETE | `/api/posts/:id` | owner or admin | Delete a post        |

### Admin

| Method | Path                   | Auth  | Description                     |
| ------ | ---------------------- | ----- | ------------------------------- |
| GET    | `/api/admin/users`     | admin | List all users with post counts |
| PUT    | `/api/admin/users/:id` | admin | Change a user's role            |

### Feeds & RSS

| Method | Path            | Auth  | Description                                           |
| ------ | --------------- | ----- | ----------------------------------------------------- |
| GET    | `/api/feeds`    | —     | List tracked feeds (presets + user-added) with status |
| POST   | `/api/feeds`    | —     | Add a new feed (auto-fetches its title)               |
| DELETE | `/api/feeds`    | admin | Remove a feed                                         |
| GET    | `/api/rss?url=` | —     | Fetch parsed items for a feed URL                     |

### Monitoring

| Method | Path                     | Description                                                                       |
| ------ | ------------------------ | --------------------------------------------------------------------------------- |
| GET    | `/api/health`            | Liveness + DB connectivity check                                                  |
| GET    | `/api/stats`             | Total user/post counts                                                            |
| GET    | `/api/count`             | Total request count (all-time, last 24h)                                          |
| GET    | `/api/dashboard/summary` | Aggregated metrics: requests per feed/client, unique clients, feed status summary |

## RSS-to-LMS workflow

1. **Source**: course blogs, department notices and research feeds are registered with a URL
2. **Ingest**: new entries are fetched and parsed from XML, and feed health is recorded
3. **Tag and route**: items are classified (reading, announcement, lecture, dataset) and matched to a module
4. **Publish**: approved items appear in the matching module, newest first

## Security notes

- Passwords are hashed with bcryptjs; plaintext is never stored
- `JWT_SECRET` has no default, and Compose will not start without it
- Set `COOKIE_SECURE=true` and serve the site over HTTPS in any real deployment
- The SQLite database contains user credentials: keep it out of version control and back it up separately

## Known Limitations / Deployment Notes

- The current Docker Compose setup bind-mounts the SQLite file and bakes the frontend's API URL in at build time. In a production deployment this would be replaced with a named volume for database persistence and an nginx reverse proxy in front of both services, so the frontend and API share a single origin and the API URL never needs to be hardcoded or rebuilt on IP/domain change.
- SQLite is used for simplicity; a production deployment with concurrent write load would likely move to Postgres.
- Validation schemas (`lib/validation.ts`) are currently duplicated conceptually on the frontend for UX purposes (e.g. password length hints) since frontend and API are separate Next.js apps without a shared package — the Zod schemas here remain the actual source of truth and are always re-validated server-side regardless of client input.

## Contributing

- `main` is always deployable
- Branch per change: `feature/<name>`, `fix/<name>`
- Use Conventional Commit messages (`feat:`, `fix:`, `docs:`, `chore:`)
- Open a pull request into `main` and merge once reviewed

## Roadmap

- [ ] Scheduled feed refresh job
- [ ] Admin dashboard
- [ ] Automated tests and CI

## License

See [LICENSE](./LICENSE).

## Screenshots

| Light                                                   | Dark                                                        |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| ![Home feed, light theme](docs/screenshots/home-pg.png) | ![Home feed, dark theme](docs/screenshots/home-pg-dark.png) |

| Navigation Bar                                           | User Authenticated                                              |
| -------------------------------------------------------- | --------------------------------------------------------------- |
| ![User Welcome](docs/screenshots/user_logged_header.png) | ![Unregistered User Welcome](docs/screenshots/non_reg_user.png) |

| Menu                                                                                         | RSS-to-LMS workflow                                              |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![Slide-over menu with theme and compact navigation toggles](docs/screenshots/hamb_menu.png) | ![RSS feed view or add menu](docs/screenshots/rss_feed_load.png) |

| Server Monitor                                   | Feed detail                                                | Users per Request                                          |
| ------------------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------- |
| ![Server health](docs/screenshots/monitor_1.png) | ![Feed detail with status](docs/screenshots/monitor_2.png) | ![User request tracking](docs/screenshots/clients_log.png) |

| Wikipedia API Integration                 |
| ----------------------------------------- |
| ![Wiki API](docs/screenshots/wii_api.png) |

| Blogs Write                                           | View Posts                                                        |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| ![Write a post](docs/screenshots/blog_write_post.png) | ![View, edit, delete a post](docs/screenshots/blog_post_view.png) |

| Admin Dashboard                                     | About Section                                         |
| --------------------------------------------------- | ----------------------------------------------------- |
| ![User management](docs/screenshots/admin_dash.png) | ![Site use and info](docs/screenshots/about_snap.png) |

| Client Dashboard                                    |
| --------------------------------------------------- |
| ![User management](docs/screenshots/admin_dash.png) |
