# Full-Stack Learning Guide

## What You Are Building

This app lets a user:

1. Browse movies.
2. Pick a movie.
3. Pick a showtime.
4. Select seats.
5. Create a booking.

That simple flow contains the core pieces of most full-stack apps: UI, state, API calls, backend routes, validation, data storage, and error handling.

## How The Frontend And Backend Talk

The browser cannot read backend files directly. It sends HTTP requests.

Example:

```text
Browser click
-> fetch("http://localhost:4000/api/movies")
-> Node server receives GET /api/movies
-> backend reads data
-> backend returns JSON
-> frontend stores JSON in state
-> screen updates
```

## Important Files

- `client/src/main.js`: Main frontend logic. UI behavior and API calls start here.
- `client/src/styles.css`: App styling.
- `server/src/index.js`: Node server, static file serving, and API routes.
- `server/src/store.js`: Reads and writes the JSON data file.
- `server/data/db.json`: The current movie, showtime, seat, and booking data.

## Common Changes To Practice

### Add A Movie

Open `server/data/db.json` and add a new object to the `movies` array. Then add matching showtimes in the `showtimes` array.

### Change The UI Text

Open `client/src/main.js` and search for the text you see on screen.

### Change Colors Or Layout

Open `client/src/styles.css`.

### Add A New API Route

Open `server/src/index.js`. Add a route like:

```js
if (req.method === "GET" && url.pathname === "/api/example") {
  sendJson(res, 200, { message: "Hello from the backend" });
  return;
}
```

Then call it from `client/src/main.js` using `fetch`.

## Frameworks Used

### Browser JavaScript

The first version uses browser JavaScript so you can learn the core flow without installing packages.

Important concepts:

- `fetch`: sends HTTP requests to the backend.
- state object: stores changing values like selected seats.
- DOM events: respond to clicks and form submits.
- render function: turns state into HTML.

### Node.js HTTP

The backend uses Node's built-in HTTP module. Frameworks like Express make this shorter, but the underlying idea is the same.

Important concepts:

- route: a URL plus HTTP method, like `GET /api/movies`.
- request: what the browser sends to the server.
- response: what the server sends back.
- static file serving: sends HTML, CSS, and JS files to the browser.

### React And Express Later

React helps you build larger frontends as components. Express helps you build backend APIs with cleaner routing and middleware. They are excellent next steps after this foundation.

### REST API

REST is a common way to design APIs.

- `GET`: read data.
- `POST`: create data.
- `PUT` or `PATCH`: update data.
- `DELETE`: remove data.

This app uses:

- `GET /api/movies`
- `GET /api/showtimes`
- `GET /api/seats`
- `POST /api/bookings`

## How To Navigate In VS Code

- Use the Explorer panel on the left to open files.
- Press `Cmd + P` to quickly open a file by name.
- Press `Cmd + Shift + F` to search the whole project.
- Press `Ctrl + \`` to open or close the terminal.
- Use split editor when comparing frontend and backend files.

Good split-screen learning setup:

- Left editor: `client/src/main.js`
- Right editor: `server/src/index.js`
- Terminal: app server

## How To Debug API Calls

1. Open browser DevTools.
2. Go to the `Network` tab.
3. Click around in the app.
4. Select a request like `/api/movies`.
5. Look at:
   - Request URL
   - Request Method
   - Status Code
   - Response JSON

You can also test the backend directly:

```bash
curl http://localhost:4000/api/movies
```

## What To Learn Next

Once this version makes sense, upgrade one layer at a time:

- Replace JSON file storage with SQLite or PostgreSQL.
- Add authentication for users and admins.
- Add payment flow simulation.
- Add admin screens to create movies and showtimes.
- Add tests for backend routes.
- Deploy frontend and backend.
