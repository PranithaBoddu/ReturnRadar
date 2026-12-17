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

## Future Testing (later phases)
- Extend backend API coverage to products, notifications and the dashboard
- Frontend: Vitest + React Testing Library for component and hook tests
- End-to-end: Playwright for critical user flows

## Debugging Guidelines
- Check server logs for Express errors
- Verify the configured client origin and the browser policy in `server/src/middleware/auth.js`
- Ensure correct ports: client on 5173 (Vite default), server on 5000
- Confirm .env.example placeholders are correctly referenced via process.env
