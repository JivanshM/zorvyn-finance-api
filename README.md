# Zorvyn Finance Dashboard API

A backend API for a finance dashboard system with role-based access control, financial record management, and analytics endpoints.

Built with **Node.js**, **Express**, **TypeScript**, **SQLite**, and **JWT authentication**.

## Live API

**Base URL:** https://zorvyn-silk.vercel.app

**Interactive Docs:** https://zorvyn-silk.vercel.app/api/docs

## Quick Start

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
# Install dependencies
npm install

# Seed demo data (optional, creates users + sample records)
npm run seed

# Start development server
npm run dev
```

The API will be available at `http://localhost:3000`.

### Demo Credentials

| Role    | Email               | Password      |
|---------|---------------------|---------------|
| Admin   | admin@zorvyn.com    | password123   |
| Analyst | analyst@zorvyn.com  | password123   |
| Viewer  | viewer@zorvyn.com   | password123   |

## Architecture

```
src/
├── config.ts              # Environment configuration
├── database.ts            # SQLite setup, migrations, seeding
├── app.ts                 # Express app (routes, middleware, Swagger)
├── server.ts              # Local dev entry point
├── seed.ts                # Database seeder script
├── types/
│   └── index.ts           # TypeScript interfaces
├── schemas/
│   ├── auth.schema.ts     # Zod validation — auth
│   ├── user.schema.ts     # Zod validation — users
│   └── record.schema.ts   # Zod validation — records
├── middleware/
│   ├── auth.ts            # JWT authentication
│   ├── rbac.ts            # Role-based access control
│   ├── validate.ts        # Zod validation middleware
│   ├── rateLimiter.ts     # Rate limiting (global + auth)
│   └── errorHandler.ts    # Centralized error handling
├── services/
│   ├── auth.service.ts    # Registration, login, token generation
│   ├── user.service.ts    # User CRUD, role/status management
│   ├── record.service.ts  # Financial record CRUD, filtering
│   └── dashboard.service.ts # Summary, trends, analytics
└── routes/
    ├── auth.routes.ts     # POST /api/auth/*
    ├── user.routes.ts     # GET/PATCH /api/users/*
    ├── record.routes.ts   # CRUD /api/records/*
    └── dashboard.routes.ts # GET /api/dashboard/*
```

### Design Decisions

- **Layered architecture**: Routes → Services → Database. Routes handle HTTP concerns, services contain business logic, database layer manages persistence.
- **SQLite with better-sqlite3**: Chosen for simplicity and zero-config setup. Synchronous API avoids callback complexity. Easily replaceable with PostgreSQL for production.
- **Zod validation**: Schema-first validation at the route level. Provides type inference and detailed error messages.
- **Soft deletes**: Financial records use `deleted_at` timestamps instead of hard deletes, preserving audit history.
- **Role hierarchy**: `viewer < analyst < admin`. The `requireMinRole` middleware supports hierarchical permission checks.

## API Reference

### Authentication

| Method | Endpoint             | Description              | Auth Required |
|--------|----------------------|--------------------------|---------------|
| POST   | `/api/auth/register` | Register a new user      | No            |
| POST   | `/api/auth/login`    | Login, receive JWT token | No            |

### Users

| Method | Endpoint                 | Description           | Min Role |
|--------|--------------------------|-----------------------|----------|
| GET    | `/api/users/me`          | Current user profile  | Any      |
| GET    | `/api/users`             | List all users        | Admin    |
| GET    | `/api/users/:id`         | Get user by ID        | Admin    |
| PATCH  | `/api/users/:id`         | Update user details   | Admin    |
| PATCH  | `/api/users/:id/role`    | Change user role      | Admin    |
| PATCH  | `/api/users/:id/status`  | Activate/deactivate   | Admin    |

### Financial Records

| Method | Endpoint                | Description                     | Min Role |
|--------|-------------------------|---------------------------------|----------|
| POST   | `/api/records`          | Create a record                 | Admin    |
| GET    | `/api/records`          | List records (filtered, paged)  | Any      |
| GET    | `/api/records/categories` | List unique categories        | Any      |
| GET    | `/api/records/:id`      | Get record by ID                | Any      |
| PATCH  | `/api/records/:id`      | Update a record                 | Admin    |
| DELETE | `/api/records/:id`      | Soft delete a record            | Admin    |

**Query Parameters for `GET /api/records`:**

| Param      | Type   | Description                        |
|------------|--------|------------------------------------|
| `page`     | int    | Page number (default: 1)           |
| `limit`    | int    | Items per page (default: 20, max: 100) |
| `type`     | string | Filter by `income` or `expense`    |
| `category` | string | Filter by category name            |
| `date_from`| string | Start date (YYYY-MM-DD)            |
| `date_to`  | string | End date (YYYY-MM-DD)              |
| `search`   | string | Search in description and category |

### Dashboard / Analytics

| Method | Endpoint                       | Description               | Min Role |
|--------|--------------------------------|---------------------------|----------|
| GET    | `/api/dashboard/summary`       | Income, expenses, balance | Analyst  |
| GET    | `/api/dashboard/category-totals` | Totals grouped by category | Analyst  |
| GET    | `/api/dashboard/trends`        | Monthly/weekly trends     | Analyst  |
| GET    | `/api/dashboard/recent`        | Recent activity           | Any      |

### Utility

| Method | Endpoint       | Description       |
|--------|----------------|-------------------|
| GET    | `/`            | API info + links  |
| GET    | `/api/health`  | Health check      |
| GET    | `/api/docs`    | Swagger UI        |
| GET    | `/api/docs.json` | OpenAPI spec    |

## Access Control Matrix

| Action                    | Viewer | Analyst | Admin |
|---------------------------|--------|---------|-------|
| View records              | Yes    | Yes     | Yes   |
| View recent activity      | Yes    | Yes     | Yes   |
| View summary/analytics    | No     | Yes     | Yes   |
| View trends               | No     | Yes     | Yes   |
| Create records            | No     | No      | Yes   |
| Update records            | No     | No      | Yes   |
| Delete records            | No     | No      | Yes   |
| Manage users              | No     | No      | Yes   |
| View own profile          | Yes    | Yes     | Yes   |

## Features

### Core
- JWT authentication with bcrypt password hashing
- Role-based access control (viewer, analyst, admin)
- Financial record CRUD with filtering, pagination, and search
- Dashboard analytics (summary, category totals, trends)
- Soft delete for financial records

### Optional (Implemented)
- **Token authentication** — JWT with configurable expiry
- **Pagination** — All list endpoints support `page` and `limit`
- **Search** — Full-text search across record descriptions and categories
- **Soft deletes** — Records are marked deleted, not removed
- **Rate limiting** — Global (100 req/15min) and auth-specific (20 req/15min)
- **Unit + integration tests** — 27 tests across auth, users, records, and dashboard
- **API documentation** — Interactive Swagger UI at `/api/docs`
- **Input validation** — Zod schemas with descriptive error messages

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch
```

**27 tests** covering:
- Auth: registration, login, validation, duplicate handling
- Records: CRUD, RBAC enforcement, filtering, soft delete
- Dashboard: summary, trends, category totals, access control
- Users: profile, listing, role changes, deactivation

## Deployment

### Vercel

The project includes `vercel.json` for serverless deployment. On Vercel, the API uses an in-memory SQLite database seeded with demo data on each cold start.

```bash
npm i -g vercel
vercel
```

### Local Production

```bash
npm run build
npm start
```

## Environment Variables

| Variable       | Default                        | Description               |
|----------------|--------------------------------|---------------------------|
| `PORT`         | `3000`                         | Server port               |
| `JWT_SECRET`   | `dev-secret-change-in-production` | JWT signing key        |
| `JWT_EXPIRES_IN` | `24h`                        | Token expiry duration     |
| `DB_PATH`      | `./data/finance.db`            | SQLite database file path |
| `NODE_ENV`     | —                              | Set to `production`       |

## Assumptions & Tradeoffs

1. **SQLite for simplicity**: Chosen over PostgreSQL to minimize setup. The service layer abstracts DB access, making it straightforward to swap.
2. **New users default to `viewer` role**: Self-registration creates viewer accounts. Admin promotion is required for elevated access.
3. **Soft deletes only on records**: Users are deactivated (status change), not deleted, to preserve referential integrity.
4. **In-memory DB on Vercel**: Serverless functions don't have persistent filesystems. Demo data is seeded on cold start. For production, swap to a hosted database.
5. **Rate limiting is per-instance**: In a multi-instance deployment, use Redis-backed rate limiting instead.

## Tech Stack

| Component       | Technology         |
|-----------------|--------------------|
| Runtime         | Node.js 18+       |
| Framework       | Express 4          |
| Language        | TypeScript 5       |
| Database        | SQLite (better-sqlite3) |
| Validation      | Zod                |
| Authentication  | JWT (jsonwebtoken) |
| Password Hashing| bcryptjs           |
| Rate Limiting   | express-rate-limit |
| API Docs        | Swagger (swagger-jsdoc + swagger-ui-express) |
| Testing         | Vitest + Supertest |
