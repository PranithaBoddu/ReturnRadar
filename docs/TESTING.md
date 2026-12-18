# TESTING.md

## Testing Strategy for Phase 1
Phase 1 establishes the project foundation and verification steps for later phases. The testing strategy will evolve to cover all features.

## Phase 1 Verification Steps
### Frontend Production Build
```bash
cd client
npm run build
```
Expected: build completes with no errors, `dist/` output generated.

### Backend Health Endpoint
```bash
cd server
npm run dev
curl -s http://localhost:5000/api/health
```
Expected response: `{"success":true,"message":"ReturnRadar API is running"}`

### Dependency Verification
```bash
cd client && npm ls
cd server && npm ls
```
Expected: no invalid or missing dependencies.

### Directory Structure Verification
```bash
ls client/src/components/common
ls client/src/components/layout
ls client/src/components/dashboard
ls client/src/components/products
ls client/src/components/notifications
ls client/src/context
ls client/src/pages
ls client/src/services
ls client/src/utils
ls server/src/config
ls server/src/controllers
ls server/src/middleware
ls server/src/models
ls server/src/routes
ls server/src/services
ls server/src/utils
ls server/tests
```
Expected: all directories exist.

## Phase 2 authentication

Run from the repository root in Windows CMD.

```cmd
npm.cmd --prefix server test
git diff --check
```

The refactor verification run passed all 10 tests with no failures or skips. The whitespace check exited successfully with no output. The suite uses Node's test runner and Supertest. Authentication tests use an in-memory store with the Mongoose User model and a simulated connection failure. They require no Atlas credentials.

| Endpoint | Expected behavior |
| --- | --- |
| POST `/api/auth/register` | Returns 201 and a session cookie. Rejects invalid input with 400 and duplicate email with 409. |
| POST `/api/auth/login` | Returns 200 and a session cookie. Unknown accounts and incorrect passwords receive the same 401 response. |
| GET `/api/auth/me` | Returns the current user or 401 for missing, invalid or expired sessions. |
| POST `/api/auth/logout` | Returns 200 and clears the browser cookie. |

Regression checks cover trimmed names of 1, 2, 50 and 51 Unicode code points in both validation layers, verification of the original password against the stored hash, and matching token and cookie lifetimes. The suite also checks hostile origins, rate limits, production cookie flags, error redaction and Phase 1 health.

When omitted, `JWT_EXPIRES_IN` defaults to 24 hours. Use a positive whole number of seconds or a duration such as `90s`, `15m`, `2h` or `7d`. Empty, malformed, zero or negative values and durations over 2,147,483,647 seconds fail startup. Both registration and login use the same lifetime for JWT expiry and cookie Max-Age.

### Manual verification before the refactor

The developer confirmed MongoDB Atlas connectivity and reported **9 of 9 authentication checks passed** using curl in Windows CMD. Individual case results were not provided. The isolated refactor run did not repeat these live checks.

## Phase 3 product management

Run the same two commands above from the repository root. The Phase 3 run passed 17 tests (10 existing and 7 new), with no failures or skips. The whitespace check passed.

`server/test/product.test.js` uses Node's mock clock, signed test cookies, Supertest and an in-memory Product subclass. It exercises Mongoose validation and deadline hooks without connecting to Atlas. MongoDB persistence, indexes and simultaneous writes are outside this suite.

| Route | Expected behavior |
| --- | --- |
| POST `/api/products` | 201 with the authenticated user's product |
| GET `/api/products` | 200 with the user's filtered and sorted products |
| GET or PATCH `/api/products/:id` | 200 with the current or updated product |
| DELETE `/api/products/:id` | 200 with the removed product |
| PATCH `/api/products/:id/return` | 200 with the original return timestamp preserved on retries |

Send purchase dates as `YYYY-MM-DD`. Calendar dates use UTC midnight for storage and Asia/Kolkata for today's date. Tests cover midnight, leap years, month ends, status boundaries, edits and zero periods. Returned products retain stored dates but have null countdowns and nearest deadline, with statuses Returned and No Warranty.

Use `search` for a case-insensitive name or platform substring. Combine `category`, `platform`, `returnStatus` and `warrantyStatus` for exact filters (platform ignores case). Use `sort=purchasePrice` or `sort=purchaseDate` with an optional leading minus for descending order. Default is `-purchaseDate`. Use `sort=nearestDeadline` for the earliest active date including today, with unavailable dates last.

Tests check invalid input and IDs (400), missing sessions (401), hostile origins (403), and missing or non-owned products (404).

## Phase 4C dashboard and in-app reminders

Run from the repository root in PowerShell.

```powershell
node --test client/dashboard.test.js
npm.cmd --prefix client run build
git diff --check
```

All nine calculation tests passed. They cover empty accounts, spending in paise, platform grouping, returned products, unavailable policies, expiry boundaries, event order, reminder identity, user isolation, recent history and Kolkata time.

Windows returned EPERM when Vite tried to write its temporary configuration. The production build passed in memory using the project configuration and Vite 7.3.8 with file output disabled. This check does not create a deployable directory.

### Developer-confirmed browser verification

The developer manually verified authentication, the dashboard, product management, notifications, the profile dropdown and logout confirmation. The developer also confirmed that the spending chart no longer shows a tooltip over the total.

### Browser regression checklist

Use these scenarios for repeat checks. The developer reported results by feature, without a separate result for each scenario.

1. Start with an empty account. Add a purchase and compare the totals, chart, recent row and deadlines with My Products. Repeat with mixed-case platform names and zero spending.
2. Filter My Products, edit a purchase, mark it returned and delete it. Check the bell and unfiltered dashboard after each change.
3. Check both policies on one product, View All, keyboard access, mobile layout, outside click and Escape. Mark one alert and then all alerts read. Reload and switch accounts to check isolation.
4. Verify refresh on focus and Kolkata midnight. Check retry after a failed request and confirm new urgency milestones appear unread.

## Future Testing (later phases)
- Extend backend API coverage to notifications and the dashboard
- Frontend: Vitest + React Testing Library for component and hook tests
- End-to-end: Playwright for critical user flows

## Debugging Guidelines
- Check server logs for Express errors
- Verify the configured client origin and the browser policy in `server/src/middleware/auth.js`
- Ensure correct ports: client on 5173 (Vite default), server on 5000
- Confirm .env.example placeholders are correctly referenced via process.env
