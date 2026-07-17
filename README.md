# CollectPro

Enterprise membership collection platform for tracking members, guests, payments, reminders, receipts, and operational analytics.

## Stack

- **Client:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, Zod
- **Server:** Express 5, Prisma 6, PostgreSQL, JWT auth, Zod validation
- **Ops:** Docker Compose, structured file logging, environment-based config

## Features

- User management with **Admin / Staff** roles and permission checks
- Members (CRUD), soft delete + restore, categories
- Payments with receipt numbers, PDF/print/WhatsApp/email templates
- Reports, charts, exports, global search
- Audit logs + activity timeline
- Payment reminders
- Backup export / settings restore
- App settings, dashboard widget customization
- Dark mode / theme support
- Profile, change password, avatar upload
- Server-side pagination, search, filtering, sorting
- Prisma transactions for receipt assignment and settings updates
- Application + error logging

## Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm 10+

## Quick start (local)

### 1. Database

Create a PostgreSQL database and set `DATABASE_URL` in `server/.env` (see `server/.env.example`).

### 2. Server

```bash
cd server
cp .env.example .env
npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

API runs at `http://localhost:5001`.

### 3. Client

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173` and proxies `/api` to the server.

### Seed credentials

| Role  | Email                   | Password  |
|-------|-------------------------|-----------|
| Admin | `admin@collectpro.com`  | `Admin@123` |
| Staff | `staff@collectpro.com`  | `Staff@123` |

## Docker

```bash
docker compose up --build
```

- API: `http://localhost:5001`
- Postgres: `localhost:5432` (`collectpro` / `collectpro`)

Seed after first boot if needed:

```bash
docker compose exec api npx prisma db seed
```

## Production build

```bash
# Server
cd server && npm run build && NODE_ENV=production npm start

# Client
cd client && npm run build && npm run preview
```

For a single-container deploy, use the root `Dockerfile` (runs migrations then starts the API). Serve the Vite `client/dist` behind nginx or mount it from Express as needed.

## Project structure

```
CollectPro/
├── client/                 # React SPA
│   └── src/
│       ├── app/            # Router, error boundary
│       ├── components/     # Layout + shared UI
│       ├── features/       # Domain pages (members, payments, …)
│       ├── hooks/          # React Query hooks
│       ├── lib/            # API client, utils, permissions
│       └── services/       # HTTP service layer
└── server/
    ├── prisma/             # Schema, migrations, seed
    └── src/
        ├── config/         # Environment config
        ├── controllers/
        ├── middleware/     # Auth, authorize, validate, errors
        ├── routes/
        ├── services/       # Business logic + Prisma
        └── utils/          # Logger, JWT, permissions
```

## API overview

| Area        | Base path           |
|-------------|---------------------|
| Auth        | `/api/auth`         |
| Users       | `/api/users`        |
| Members     | `/api/members`      |
| Payments    | `/api/payments`     |
| Categories  | `/api/categories`   |
| Reports     | `/api/reports`      |
| Search      | `/api/search`       |
| Dashboard   | `/api/dashboard`    |
| Audit       | `/api/audit`        |
| Settings    | `/api/settings`     |
| Backup      | `/api/backup`       |
| Reminders   | `/api/reminders`    |
| Receipts    | `/api/receipts`     |

## Security notes

- Change `JWT_SECRET` before production
- Prefer a specific `CORS_ORIGIN` over `*`
- STAFF cannot manage users, categories, backups, or hard-delete members
- Soft-deleted members keep payment history and can be restored by Admin

## License

Private / internal use.
