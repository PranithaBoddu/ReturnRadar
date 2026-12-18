# AI_USAGE.md

## Purpose
This document records development activities, decisions, and notes related to the ReturnRadar project as worked on by Code-Zero.

## Development Log
- **2026-12-16**: Initialized project structure with React frontend (Vite + Tailwind v4) and Express backend (ES modules). Created directory scaffolding, installed dependencies, and configured health endpoint.

### Phase 2 authentication

Code-Zero implemented MongoDB startup checks and cookie-based authentication under `/api/auth`. Following the developer's review, Code-Zero separated database connection, routes, controllers, middleware, the User model and token handling into the existing backend folders. Startup still waits for MongoDB and User index initialization before listening.

Registration hashes the password once with bcrypt. The API and schema share a trimmed 2–50 character name rule. Startup validates `JWT_EXPIRES_IN` and uses the same lifetime for the JWT and HttpOnly cookie. The refactor retained origin checks, rate limiting and sanitized errors.

The developer independently confirmed MongoDB Atlas connectivity and reported nine of nine authentication checks passing with curl in Windows CMD before the refactor. Code-Zero added isolated regression coverage and ran the backend suite and whitespace check. See [Testing](TESTING.md) for scope and results.

## Phase 3 product management

Using the developer's approved approach on `feature/product-management`, Code-Zero implemented the backend product model, Kolkata calendar calculations, authenticated product routes, controller and isolated tests. The first run exposed a test fixture that reloaded the regular Mongoose model. Keeping reloaded products in the in-memory subclass fixed the timeout. The rerun passed all 17 tests. No Atlas connection, frontend changes, dashboard or reminder delivery were involved.

## Phase 4C dashboard and deadline reminders

Code-Zero assisted with the authenticated product collection, dashboard summaries, Recharts spending chart, upcoming deadlines, recent purchases and notification bell. The existing product dialog handles actions across pages. Totals use integer paise and exclude returns. Only read event IDs persist under an account-specific browser storage key.

The assistant added deterministic Node tests and verified production compilation in memory. Windows denied the standard Vite temporary file write. No dependency or backend changes were made for this phase.

## Profile and spending chart refinements

Code-Zero moved the account name, email and Logout action from both sidebars into a dropdown opened by the profile avatar. The confirmation dialog reuses the existing logout handler and disables its buttons while the request is in progress.

The developer spotted a tooltip covering the spending total. The chart now shows the active platform, amount and percentage in the centre of the donut and restores the total when no platform is active. The developer confirmed in the browser that the overlap was gone.

The developer also confirmed manual browser checks of authentication, the dashboard, product management, notifications, the profile dropdown and logout confirmation. See [Testing](TESTING.md) for the historical results and regression checklist.

## Code0 Workflow Notes
- Follows planned-development workflow: plan → approve → build → verify
- Uses `code0_task_start` and `code0_task_complete` for each discrete task
- Preserves existing Git history and README.md
- Security: Only .env.example files created; actual .env files excluded via .gitignore
- All credentials referenced via `process.env` (no hardcoded values)
- Windows-compatible terminal commands used throughout
- No Docker, receipt uploads, settings page, WebSockets, or multi-currency support implemented
