# ReturnRadar

[Live demo](https://returnradar-pf75.onrender.com) · [Testing notes](docs/TESTING.md) · [AI usage](docs/AI_USAGE.md) · [Deployment](DEPLOYMENT.md)

ReturnRadar helps you answer two questions after a purchase. **Can I still return it? Is it still under warranty?** Enter the purchase date and store policy once, then check the dashboard for approaching deadlines and spending by store.

## Try it in two minutes

Open the [live app](https://returnradar-pf75.onrender.com) and create an account. The first visit after a period of inactivity may take a little longer.

1. Choose **Add Product**. Enter Sony Headphones, Electronics, Amazon, ₹2,499 and today's date. Set the return period to 7 days and the warranty to 12 months.
2. Check the deadline preview and save. The dashboard should show ₹2,499 in purchases for a new account. Hover over or tap the Amazon segment to see its share.
3. In **My Products**, edit the return period to 2 days. Save and check for **Expiring Soon** on the card and a reminder under the bell.
4. Mark the headphones as returned. The purchase stays in your history, while its active countdowns disappear. Check the dashboard to see the updated total.

## Features

- **Personal product library** — Add, view, edit and delete purchases. Keep order IDs and notes alongside each item.
- **Search and filters** — Search by product or store, combine category, platform and status filters, or sort by price, purchase date or nearest deadline.
- **Dashboard** — See product count, purchase value, expiring returns, active warranties, spending by platform, upcoming deadlines and the five most recent additions.
- **In-app reminders** — Review approaching deadlines, mark individual reminders as read or clear the unread count. Read status is saved separately for each account in the current browser.
- **Account isolation** — Each product belongs to one user. The API checks ownership on every product request and returns the same 404 for missing and other users' products.

## Application Screenshots

### Dashboard
Overview of purchases, spending analytics and upcoming deadlines.

![Dashboard](docs/screenshots/dashboard.png)

### Product Management
Search, filter and manage purchases with real-time deadline statuses.

![Product Management](docs/screenshots/products.png)

### Add Product
Enter purchase information and preview automatically calculated deadlines.

![Add Product](docs/screenshots/add-product.png)

### In-App Notifications
Track approaching return deadlines and warranty expirations.

![Notifications](docs/screenshots/notifications.png)

### Authentication
Sign in to access your personal purchase library.

![Login](docs/screenshots/login.png)

## How deadlines work

ReturnRadar uses the calendar date in **Asia/Kolkata**. The API stores dates at UTC midnight, recalculates deadlines when purchase details change and computes remaining days when it returns products.

| Rule | Example |
| --- | --- |
| Add the return period in days | A 10 December purchase with a 7-day policy can be returned through 17 December. |
| Count the deadline itself as valid | On 17 December the status is **Expires Today**. On 18 December it is **Expired**. |
| Add warranty months using calendar arithmetic | One month from 31 January ends on 28 February, or 29 February in a leap year. |
| Treat a zero period as unavailable | A product with zero return days can still have an active warranty. |
| Preserve return history | Marking a product returned twice keeps the original return timestamp. |

Return reminders begin 3 days before the deadline and warranty reminders begin 30 days before expiry. Returned products keep their historical dates and are excluded from active reminders and spending. The dashboard adds prices in integer paise before formatting them as INR.

## Architecture

| Layer | Tools and responsibilities |
| --- | --- |
| Client | React, Vite, Tailwind CSS, React Router, Axios and Recharts handle forms, navigation, API requests and charts. |
| API | Node.js and Express 5 handle authentication, validation, ownership checks and deadline calculations. |
| Data | Mongoose models store users and purchases in MongoDB. Each product references its owner. |

`AuthContext` restores the session through `GET /api/auth/me`. The server hashes passwords with bcrypt and sends the JWT in an HttpOnly cookie. Origin checks, authentication rate limits and Helmet provide additional protection.

`ProductsContext` shares the full purchase list between the dashboard, notification bell and default product view. Filtered searches use separate API requests so searching for one store leaves dashboard totals unchanged.

During development, Vite and Express run on separate ports. In production, Express serves the compiled React app from `client/dist` and the API under `/api` on the same origin.

## Run locally

Use Node.js 24, npm, Git and a local MongoDB instance or MongoDB Atlas. Run the following commands from the repository root after cloning.

```sh
git clone https://github.com/PranithaBoddu/ReturnRadar.git
cd ReturnRadar
npm ci --prefix client --include=dev
npm ci --prefix server --include=dev
```

### Configure the server

Create `server/.env` using `server/.env.example` as a guide. For a local MongoDB instance, use these settings.

```dotenv
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/returnradar
JWT_SECRET=replace_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Generate a secret and replace `replace_me` with the output before starting the server.

```sh
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

For Atlas, replace `MONGODB_URI` with your database connection string and allow your current IP address in Atlas. Keep credentials and `.env` files out of Git.

### Start the app

In one terminal, start the API.

```sh
npm --prefix server run dev
```

In a second terminal at the repository root, start React.

```sh
npm --prefix client run dev
```

Open [ReturnRadar](http://localhost:5173) and check [API health](http://localhost:5000/api/health). The client defaults to `http://localhost:5000/api` in development. If Vite uses another port, update `CLIENT_URL` to match the browser origin and restart the API.

## API overview

| Method | Path | Action |
| --- | --- | --- |
| GET | `/api/health` | Check API availability |
| POST | `/api/auth/register` | Create an account and sign in |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Restore the current session |
| POST | `/api/auth/logout` | Clear the session cookie |
| GET, POST | `/api/products` | List or create purchases |
| GET, PATCH, DELETE | `/api/products/:id` | View, update or delete a purchase |
| PATCH | `/api/products/:id/return` | Mark a purchase as returned |

All product routes require a signed-in session. For example, `GET /api/products?category=Electronics&sort=nearestDeadline` lists the user's electronics with the nearest upcoming deadlines first.

## Tests and build

Build first so the backend suite runs the production SPA asset test. It skips that test when `client/dist/index.html` is missing.

```sh
npm --prefix client run build
npm --prefix server test
node --test client/dashboard.test.js
```

The pre-deployment test run passed **21 backend tests and 9 frontend tests**. The backend suite covers authentication, ownership, product operations, deadline boundaries and production routing. The frontend suite checks dashboard calculations and reminder logic. API tests use isolated storage, so they do not require Atlas credentials.

See [testing notes](docs/TESTING.md) for verification details and [deployment instructions](DEPLOYMENT.md) for the Render setup.

## How I used AI during development

I used the CodeZero extension in VS Code for implementation and debugging, and ChatGPT for planning and troubleshooting. These are four places where I checked the generated work myself.

| Task | How CodeZero helped | What I checked |
| --- | --- | --- |
| Cookie authentication | Separated the routes, controller and authentication middleware. | I called the profile endpoint with and without a saved cookie. Only the authenticated request returned the test user's details. |
| Deadline calculations | Added date helpers and tests for month ends, leap years and unavailable policies. | I created products with different purchase dates and checked the displayed deadlines. A watch bought on 10 December with a 7-day return window showed **Expires Today** on 17 December. |
| Spending chart | Changed the chart to show the selected platform inside the donut. | I spotted the original tooltip covering the total, then checked the updated chart in the browser to confirm the overlap was gone. |
| Windows build issue | Traced the Vite startup failure to a blocked native Rolldown binding. | I reproduced the error locally and confirmed the development server started with Vite 7.3.8 and the React plugin 5.2.0. I also opened the deployed app on Render. |

## Current limits

Users enter store policies manually. Reminders appear inside the app, and read status does not sync across devices. Email reminders and receipt imports are possible future improvements. The API currently filters and sorts each user's collection in memory, which suits small personal libraries.
