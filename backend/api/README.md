# RSS-LMS API

Backend API for the DISPATCH RSS-to-LMS application. Built with Next.js (App Router, Route Handlers), Prisma ORM, and SQLite.

## Tech Stack

- **Framework**: Next.js (App Router API routes)
- **ORM**: Prisma
- **Database**: SQLite
- **Auth**: JWT via httpOnly cookies
- **Validation**: Zod
- **RSS Parsing**: rss-parser

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Setup

```bash
npm install
npx prisma migrate deploy   # apply migrations
npx prisma generate         # generate Prisma Client
npm run dev                 # start dev server on :3000
```

### Environment Variables

Create a `.env` file in the project root:

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | SQLite connection string | `file:./credsdb.db` |
| `JWT_SECRET` | Secret used to sign auth JWTs | any long random string |
| `FRONTEND_URL` | Origin allowed by CORS | `http://localhost:3001` |
| `COOKIE_SECURE` | Whether auth cookies require HTTPS | `false` for local/HTTP dev, `true` behind HTTPS |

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

Routes are kept thin — they handle auth checks and HTTP concerns, and delegate data access/business rules to the `services/` layer. Validation is centralized in `lib/validation.ts` so request shapes are defined once.

## Data Model

- **User** — `role` is either `ADMIN` or `USER`. Any authenticated user can create/edit/delete their own posts; admins can edit/delete any post and manage user roles.
- **Post** — belongs to a `User` (author). Full CRUD supported.
- **Feed** — a tracked RSS feed URL, either a curated preset or user-added. Has a `status` (`UP`/`DOWN`/`UNKNOWN`) maintained by a periodic background health check.
- **Client** — an anonymous visitor identifier (UUID cookie), used to track unique RSS readership independent of user accounts.
- **FeedRequestLog** — one row per RSS feed request, linking a `Feed` and a `Client`, used for per-feed and per-client metrics.
- **RequestLog** — one row per API request (method/path/status), used for total request counts. Populated automatically by the `withRequestLog` wrapper, not by the routes themselves.

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create an account |
| POST | `/api/auth/login` | — | Log in, sets `auth_token` cookie |
| POST | `/api/auth/logout` | — | Clears `auth_token` cookie |
| GET | `/api/auth/me` | required | Current authenticated user |
| PUT | `/api/auth/last-feed` | required | Save the user's last-viewed feed |

### Posts
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/posts` | — | List published posts |
| POST | `/api/posts` | required | Create a post |
| GET | `/api/posts/:id` | — | Get a single post |
| PUT | `/api/posts/:id` | owner or admin | Update a post |
| DELETE | `/api/posts/:id` | owner or admin | Delete a post |

### Admin
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/users` | admin | List all users with post counts |
| PUT | `/api/admin/users/:id` | admin | Change a user's role |

### Feeds & RSS
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/feeds` | — | List tracked feeds (presets + user-added) with status |
| POST | `/api/feeds` | — | Add a new feed (auto-fetches its title) |
| DELETE | `/api/feeds` | admin | Remove a feed |
| GET | `/api/rss?url=` | — | Fetch parsed items for a feed URL |

### Monitoring
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Liveness + DB connectivity check |
| GET | `/api/stats` | Total user/post counts |
| GET | `/api/count` | Total request count (all-time, last 24h) |
| GET | `/api/dashboard/summary` | Aggregated metrics: requests per feed/client, unique clients, feed status summary |

## Known Limitations / Deployment Notes

- The current Docker Compose setup bind-mounts the SQLite file and bakes the frontend's API URL in at build time. In a production deployment this would be replaced with a named volume for database persistence and an nginx reverse proxy in front of both services, so the frontend and API share a single origin and the API URL never needs to be hardcoded or rebuilt on IP/domain change.
- SQLite is used for simplicity; a production deployment with concurrent write load would likely move to Postgres.
- Validation schemas (`lib/validation.ts`) are currently duplicated conceptually on the frontend for UX purposes (e.g. password length hints) since frontend and API are separate Next.js apps without a shared package — the Zod schemas here remain the actual source of truth and are always re-validated server-side regardless of client input.
