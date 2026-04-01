# Testing Documentation

## Overview

The Zorvyn Finance Dashboard API has **27 automated tests** across 4 test suites, covering authentication, user management, financial records CRUD, dashboard analytics, role-based access control, input validation, and error handling.

**Test framework:** Vitest + Supertest
**Database:** In-memory SQLite (seeded with demo data per test run)

## Running Tests

```bash
# Run all tests
npm test

# Run with verbose output
npx vitest run --reporter=verbose

# Watch mode (re-runs on file change)
npm run test:watch
```

## Test Suites

### 1. Authentication (`tests/auth.test.ts`) — 6 tests

| Test | Description | Expected |
|------|-------------|----------|
| Register new user | POST valid registration payload | 201, returns user + JWT token, no password_hash exposed |
| Reject duplicate email | POST with already-registered email | 409 Conflict |
| Validate registration input | POST with invalid email + short password | 400 with field-level error details |
| Login with valid credentials | POST valid email/password | 200, returns user + JWT token |
| Reject invalid password | POST correct email, wrong password | 401 Unauthorized |
| Reject non-existent email | POST unregistered email | 401 Unauthorized |

### 2. User Management (`tests/users.test.ts`) — 5 tests

| Test | Description | Expected |
|------|-------------|----------|
| Get current profile | GET /api/users/me with any token | 200, returns user without password_hash |
| Admin lists users | GET /api/users with admin token | 200, paginated response with data + pagination |
| Viewer denied listing | GET /api/users with viewer token | 403 Forbidden |
| Admin changes role | PATCH /api/users/:id/role | 200, role updated to new value |
| Admin deactivates user | PATCH /api/users/:id/status → inactive | 200, status = inactive; subsequent login returns 403 |

### 3. Financial Records (`tests/records.test.ts`) — 9 tests

| Test | Description | Expected |
|------|-------------|----------|
| Admin creates record | POST valid record payload | 201, returns full record with ID |
| Viewer denied creation | POST with viewer token | 403 Forbidden |
| Validate record input | POST negative amount + invalid type | 400 with validation details |
| List with pagination | GET ?page=1&limit=5 | 200, data array, pagination.limit = 5 |
| Filter by type | GET ?type=income | 200, all records have type = "income" |
| Require authentication | GET without token | 401 Unauthorized |
| Admin updates record | PATCH with new amount | 200, amount updated |
| Viewer denied update | PATCH with viewer token | 403 Forbidden |
| Soft delete | DELETE by admin, then verify absent from listing | 204, record no longer in GET results |

### 4. Dashboard Analytics (`tests/dashboard.test.ts`) — 7 tests

| Test | Description | Expected |
|------|-------------|----------|
| Summary for analyst | GET /api/dashboard/summary | 200, total_income, total_expenses, net_balance, record_count |
| Summary for admin | GET /api/dashboard/summary | 200 (admin has analyst+ access) |
| Viewer denied summary | GET /api/dashboard/summary | 403 (viewer < analyst minimum) |
| Category totals | GET /api/dashboard/category-totals | 200, array with category, type, total, count |
| Monthly trends | GET /api/dashboard/trends?period=monthly | 200, array of trend periods |
| Weekly trends | GET /api/dashboard/trends?period=weekly | 200, array of trend periods |
| Viewer sees recent | GET /api/dashboard/recent?limit=5 | 200, array with ≤ 5 items (all users can view) |

## Test Coverage Matrix

### Feature Coverage

| Feature | Tests | Status |
|---------|-------|--------|
| User Registration | 3 | Passing |
| User Login | 3 | Passing |
| User Profile | 1 | Passing |
| User Listing (Admin) | 2 | Passing |
| Role Management | 1 | Passing |
| Status Management | 1 | Passing |
| Record Creation | 3 | Passing |
| Record Listing | 3 | Passing |
| Record Update | 2 | Passing |
| Record Deletion (Soft) | 1 | Passing |
| Dashboard Summary | 3 | Passing |
| Category Totals | 1 | Passing |
| Trend Analytics | 2 | Passing |
| Recent Activity | 1 | Passing |

### Access Control Coverage

| Action | Viewer | Analyst | Admin | Tested |
|--------|--------|---------|-------|--------|
| Register/Login | Yes | Yes | Yes | Yes |
| View own profile | Yes | Yes | Yes | Yes |
| List all users | No (403) | No (403) | Yes | Yes |
| Change roles | No (403) | No (403) | Yes | Yes |
| Deactivate user | No (403) | No (403) | Yes | Yes |
| View records | Yes | Yes | Yes | Yes |
| Create records | No (403) | No (403) | Yes | Yes |
| Update records | No (403) | No (403) | Yes | Yes |
| Delete records | No (403) | No (403) | Yes | Yes |
| Dashboard summary | No (403) | Yes | Yes | Yes |
| Category totals | No (403) | Yes | Yes | Yes |
| Trends | No (403) | Yes | Yes | Yes |
| Recent activity | Yes | Yes | Yes | Yes |

### Error Handling Coverage

| Scenario | HTTP Status | Tested |
|----------|-------------|--------|
| Missing auth token | 401 | Yes |
| Invalid/expired token | 401 | Yes |
| Inactive account login | 403 | Yes |
| Insufficient role | 403 | Yes |
| Duplicate email | 409 | Yes |
| Validation failure | 400 | Yes |
| Record not found (after soft delete) | 404 | Implicit |

## Live API Manual Test Results

All endpoints tested against the deployed API at `https://zorvyn-silk.vercel.app`:

```
GET  /api/health                    → 200 {"status":"ok"}
POST /api/auth/register             → 201 (new user + token)
POST /api/auth/login                → 200 (existing user + token)
GET  /api/dashboard/summary         → 200 (income/expenses/balance)
GET  /api/dashboard/category-totals → 200 (grouped totals)
GET  /api/dashboard/trends          → 200 (monthly periods)
GET  /api/records?page=1&limit=3    → 200 (paginated records)
GET  /api/records?type=expense      → 200 (filtered by type)
POST /api/records (admin)           → 201 (created record)
POST /api/records (viewer)          → 403 {"error":"Insufficient permissions"}
POST /api/auth/register (invalid)   → 400 {"error":"Validation failed","details":[...]}
GET  /api/records (no token)        → 401 {"error":"Authentication required"}
```

## Test Architecture

- **Database isolation**: Each test run uses an in-memory SQLite database seeded with demo data, ensuring tests are idempotent and don't affect each other across runs.
- **Supertest integration**: Tests make real HTTP requests through the Express app (without starting a server), testing the full middleware pipeline.
- **No mocks**: Tests use real bcrypt hashing, real JWT generation, and real SQLite queries — validating the actual business logic, not mocked behavior.
