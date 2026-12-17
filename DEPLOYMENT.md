# Deploy ReturnRadar to Render

Create a single Node web service from the deployment branch. Leave Root
Directory blank and set the health check path to `/api/health`.

**Build command**

```sh
npm ci --prefix client --include=dev && npm run build --prefix client && npm ci --prefix server --omit=dev
```

**Start command**

```sh
npm start --prefix server
```

Configure these variables in Render's Environment settings.

| Variable | Value |
| --- | --- |
| `NODE_VERSION` | `24` |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas connection string including database name and a dedicated database user |
| `JWT_SECRET` | A private random secret of at least 32 characters |
| `CLIENT_URL` | Optional HTTPS origin such as `https://app.example.com`. Defaults to `RENDER_EXTERNAL_URL`. |
| `JWT_EXPIRES_IN` | Optional lifetime such as `1d`. Defaults to one day. |

Allow the service's outbound IP ranges in Atlas Network Access. Keep secrets
on the server. Startup connects to MongoDB before binding to `0.0.0.0` on
Render's assigned `PORT`.

Use the configured origin consistently. Only one browser origin is allowed.
Express serves `client/dist` alongside `/api` and trusts one proxy hop in
production for IP rate limiting. Verify the forwarded client IP if the
proxy topology changes. Helmet defaults allow Google Fonts and inline chart
styles while restricting scripts to the same origin.

After deployment, verify that `/api/health` returns JSON and `/api/missing`
returns JSON with status 404. Sign in, refresh `/dashboard` and check that
the session persists, charts render and Inter loads.

## Local checks

Install both packages with dev dependencies for testing. Build first so
the backend integration test can check the generated HTML and JavaScript.

```sh
npm ci --prefix client --include=dev
npm ci --prefix server --include=dev
npm run build --prefix client
node --test client/dashboard.test.js
npm test --prefix server
git diff --check
```

For development, supply local database and JWT settings and run
`npm run dev --prefix server` and `npm run dev --prefix client` separately.
Vite defaults to `http://localhost:5173`. Axios uses
`http://localhost:5000/api` unless the Vite process has a development
`VITE_API_URL` override. Production always uses `/api`.
