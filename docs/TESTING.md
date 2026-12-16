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

## Future Testing (later phases)
- Backend: Jest + Supertest for API tests (auth, products, notifications, dashboard)
- Frontend: Vitest + React Testing Library for component and hook tests
- End-to-end: Playwright for critical user flows

## Debugging Guidelines
- Check server logs for Express errors
- Verify CORS settings in app.js for cross-origin requests
- Ensure correct ports: client on 5173 (Vite default), server on 5000
- Confirm .env.example placeholders are correctly referenced via process.env
