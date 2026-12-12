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

## Project structure
```
rss-blog-app/
├── backend/
│   ├── api/                 # Next.js API app
│   │   ├── app/             # route handlers
│   │   └── prisma/          # schema.prisma, migrations (SQLite file is not committed)
│   └── .env.example
├── frontend/
│   ├── app/                 # pages: home, about, settings, login, feed/[slug]
│   ├── public/
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend API | Next.js 16 (route handlers), TypeScript |
| Database | SQLite via Prisma ORM |
| Auth | JWT in a cookie, bcryptjs password hashing |
| RSS | rss-parser |
| Packaging | Docker, Docker Compose |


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

Service   |  Default URL
------------------------
Frontend  |  http://localhost  
API       |  http://localhost:3000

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

Variable                     | Description                                        | Default
-----------------------------------------------------------------------------------------------
`NEXT_PUBLIC_API_URL`        | URL the **browser** uses to reach the API          | `http://localhost:3000`
`FRONTEND_URL`               | URL the frontend is served from (CORS and cookies) | `http://localhost` 
`JWT_SECRET`                 | Secret used to sign tokens. **Required**           | none 
`COOKIE_SECURE`              | Set `true` once served over HTTPS                  | `false` 
`FRONTEND_PORT` / `API_PORT` | Host port overrides                                | `80` / `3000`                

**API-only**

Variable       | Description                           | Example
-----------------------------------------------------------------------------------
`DATABASE_URL` | SQLite path. Set by Compose in Docker | `file:/app/prisma/credsdb.db`

> Never commit `.env`, `.env.local` or the `.db` file. Only the `.env.example` files are tracked.

## Data model
```mermaid
ER-Diagram
    User ||--o{ Post : writes
    Feed |o--o{ User : "last viewed by"
    Feed ||--o{ FeedRequestLog : receives
    Client ||--o{ FeedRequestLog : makes
```

Model              |     Purpose                                |     Key fields 
--------------------------------------------------------------------------------------------------------------
**User**           | Accounts                                   | `username`, `email`, `password` (hashed), `role` (`USER` / `ADMIN`), `lastViewedFeedId` |
**Post**           | Blog posts written by users                | `title`, `slug`, `description`, `content`, `imageUrl`, `published`, `authorId` |
**Feed**           | RSS sources                                | `url`, `title`, `isPreset`, `status` (`UP` / `DOWN` / `UNKNOWN`), `lastCheckedAt`, `lastError` |
**Client**         | Anonymous API clients, identified by id    | `firstSeenAt`, `lastSeenAt` |
**FeedRequestLog** | One row per feed request                   | `feedId`, `clientId`, `statusCode`, `success`, `createdAt` |
**RequestLog**     | One row per API request (usage monitoring) | `method`, `path`, `statusCode`, `createdAt` |

## API overview

> Confirm paths and payloads against the route handlers in `backend/api/app/`.

Area         | Purpose 
--------------------------------------------------------------------------------
| Auth       | Register, log in, log out and fetch the current user (sets or clears the auth cookie) 
| Feeds      | List, add, update and remove feeds; fetch parsed feed items; refresh feed status 
| Posts      | Create, read, update and delete posts 
| Monitoring | `GET /health` for service health; `GET /count` for the number of client requests served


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

