# Deploy ReturnRadar on Render

ReturnRadar runs as a single Node.js web service. Express serves the React build from `client/dist` and handles requests under `/api`. MongoDB Atlas stores users and purchases.

## 1. Configure the web service

Connect the GitHub repository to Render and select the branch containing the production routing changes. Leave **Root Directory** empty so the build can access both `client` and `server`. The original deployment used Ohio (US East).

**Build command**

```sh
npm ci --prefix client --include=dev && npm run build --prefix client && npm ci --prefix server --omit=dev
```

**Start command**

```sh
npm start --prefix server
```

## 2. Set environment variables

Enter these values in the Render service settings. Keep real credentials out of Git.

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas connection string with the database name and database user credentials |
| `JWT_SECRET` | A private random value of at least 32 characters |
| `JWT_EXPIRES_IN` | `7d` for a seven-day session |

For a new deployment, generate a secret locally and copy the output into Render.

```sh
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

The app reads the port from Render and uses the Render service URL as its default production origin. If using a custom domain, set `CLIENT_URL` to its HTTPS origin without a path. The production client uses relative `/api` requests.

## 3. Connect Atlas and verify the deployment

1. Add the Render service's outbound IP ranges to the Atlas project's IP access list. Confirm the database user can read and write the application database.
2. Deploy the service. Check the logs for `ReturnRadar API started`.
3. Open `/api/health` on the deployed domain and confirm the JSON response contains `"success": true`.
4. Sign in, add a test product and refresh **My Products**. Check that the product remains visible and the dashboard reflects the change.
5. Sign out and confirm the dashboard requires authentication again.

If startup fails, check the environment variables, Atlas credentials and IP access list. If the API responds but the page is blank, check that the build ran from the repository root and produced `client/dist/index.html`.

[Back to README](README.md)
