# Learn Movie Ticket

This project is a full-stack learning app for booking movie tickets. It is split into two layers:

- `client`: Browser frontend. This is the UI that users click around in.
- `server`: Node.js backend. This serves both the API and the frontend files.

## Tech Stack

- Frontend: HTML, CSS, and JavaScript
- Backend: Node.js HTTP server
- API style: REST over HTTP using JSON
- Data layer: JSON file persistence for learning, organized so it can later be replaced with PostgreSQL, MongoDB, or SQLite
- Runtime: Node.js
- Styling: CSS in one app stylesheet

This zero-install version focuses on fundamentals first: HTTP, REST, JSON, frontend state, backend routes, and persistence. After that, the same app can be upgraded to React and Express.

## How To Open In VS Code

1. Open VS Code.
2. Click `File > Open Folder...`.
3. Select `/Users/jaya/Documents/Learn_Movie_Ticket`.
4. Open the integrated terminal with `Terminal > New Terminal`.
5. Run the commands below.

## Install And Run

If `node` is installed on your computer, run:

```bash
node server/src/index.js
```

In this Codex environment, Node is available here:

```bash
/Users/jaya/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node server/src/index.js
```

Then open:

```text
http://localhost:4000
```

The API is on the same server:

```text
http://localhost:4000/api/movies
```

## Add Frameworks Later

Once the request flow makes sense, the next version should use:

- React with Vite for the frontend.
- Express for backend routing.
- PostgreSQL, SQLite, or MongoDB for data.
- Prisma or another ORM for database access.

## Learning Path

Read these in order:

1. [docs/learning-guide.md](docs/learning-guide.md): how this app works.
2. [docs/full-stack-roadmap.md](docs/full-stack-roadmap.md): what to learn next and why.
