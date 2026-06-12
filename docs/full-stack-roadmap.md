# Full-Stack Roadmap For This App

Use this as the order of learning. Each topic connects to a real file in this project.

## 1. Frontend

Goal: Build the screen the user sees.

In this project:

- `client/index.html`: loads the page.
- `client/src/styles.css`: controls layout, colors, spacing, and responsive behavior.
- `client/src/main.js`: renders movies, showtimes, seats, and checkout.

Later framework:

- React: splits the UI into reusable components.
- Vite: runs a fast frontend dev server and build process.

## 2. API Calls

Goal: Learn how the frontend asks the backend for data.

In this project:

- `fetch("/api/movies")` gets movies.
- `fetch("/api/showtimes?movieId=m-001")` gets showtimes.
- `fetch("/api/bookings", { method: "POST" })` creates bookings.

Key idea:

- The frontend sends a request.
- The backend returns JSON.
- The frontend updates state and renders again.

## 3. Backend

Goal: Receive requests, validate data, and return responses.

In this project:

- `server/src/index.js`: handles routes like `GET /api/movies` and `POST /api/bookings`.
- `server/src/store.js`: hides the file read/write details.

Later framework:

- Express: makes backend routes and middleware easier to organize.
- NestJS: a larger backend framework used in enterprise Node apps.

## 4. Database

Goal: Store data permanently.

In this project:

- `server/data/db.json`: stores movies, showtimes, seats, and bookings.

Later database options:

- SQLite: easiest first real database.
- PostgreSQL: common production database.
- MongoDB: document database, useful when data is less relational.

Later ORM:

- Prisma: lets backend code query a database with typed models.

## 5. Authentication

Goal: Know who the user is.

Possible next features:

- Sign up.
- Log in.
- Admin role for adding movies.
- Customer role for booking tickets.

Common tools:

- Sessions and cookies.
- JWT tokens.
- OAuth providers like Google sign-in.

## 6. Testing

Goal: Prove the app still works after changes.

Good first tests:

- Backend route test for `GET /api/movies`.
- Backend route test for `POST /api/bookings`.
- Frontend test for selecting a seat.

Common tools:

- Vitest for JavaScript unit tests.
- Playwright for browser tests.

## 7. Deployment

Goal: Put the app on the internet.

Common options:

- Frontend: Vercel, Netlify, or Cloudflare Pages.
- Backend: Render, Railway, Fly.io, or AWS.
- Database: Supabase, Neon, PlanetScale, MongoDB Atlas.

## 8. Git And VS Code Workflow

Daily developer loop:

1. Open folder in VS Code.
2. Start the app server.
3. Make one small change.
4. Test in the browser.
5. Check changed files with Git.
6. Commit when the change works.

