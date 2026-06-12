import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeBookingCode, readDb, writeDb } from "./store.js";

const port = process.env.PORT || 4000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.join(__dirname, "..", "..", "client");

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;
  }

  return body ? JSON.parse(body) : {};
}

async function serveStatic(req, res, url) {
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.normalize(path.join(clientRoot, requestedPath));

  if (!filePath.startsWith(clientRoot)) {
    sendJson(res, 403, { message: "Forbidden" });
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const extension = path.extname(filePath);

    res.writeHead(200, {
      "Content-Type": contentTypes[extension] || "application/octet-stream"
    });
    res.end(file);
  } catch (error) {
    if (error.code === "ENOENT") {
      const index = await fs.readFile(path.join(clientRoot, "index.html"));
      res.writeHead(200, { "Content-Type": contentTypes[".html"] });
      res.end(index);
      return;
    }

    throw error;
  }
}

async function handleApi(req, res, url) {
  const db = await readDb();

  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, { ok: true, service: "movie-ticket-api" });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/movies") {
    sendJson(res, 200, db.movies);
    return;
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/movies/")) {
    const movieId = url.pathname.split("/").at(-1);
    const movie = db.movies.find((item) => item.id === movieId);

    if (!movie) {
      sendJson(res, 404, { message: "Movie not found" });
      return;
    }

    sendJson(res, 200, movie);
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/showtimes") {
    const movieId = url.searchParams.get("movieId");
    const showtimes = movieId ? db.showtimes.filter((showtime) => showtime.movieId === movieId) : db.showtimes;

    sendJson(res, 200, showtimes);
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/seats") {
    const showtimeId = url.searchParams.get("showtimeId");

    if (!showtimeId) {
      sendJson(res, 400, { message: "showtimeId is required" });
      return;
    }

    const showtime = db.showtimes.find((item) => item.id === showtimeId);

    if (!showtime) {
      sendJson(res, 404, { message: "Showtime not found" });
      return;
    }

    const bookedSeats = db.bookings
      .filter((booking) => booking.showtimeId === showtimeId)
      .flatMap((booking) => booking.seats);

    const seats = showtime.seats.map((seat) => ({
      id: seat,
      isBooked: bookedSeats.includes(seat)
    }));

    sendJson(res, 200, seats);
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/bookings") {
    const { customerName, email, seats, showtimeId } = await readBody(req);

    if (!customerName || !email || !showtimeId || !Array.isArray(seats) || seats.length === 0) {
      sendJson(res, 400, {
        message: "customerName, email, showtimeId, and at least one seat are required"
      });
      return;
    }

    const showtime = db.showtimes.find((item) => item.id === showtimeId);

    if (!showtime) {
      sendJson(res, 404, { message: "Showtime not found" });
      return;
    }

    const validSeatIds = new Set(showtime.seats);
    const invalidSeats = seats.filter((seat) => !validSeatIds.has(seat));

    if (invalidSeats.length > 0) {
      sendJson(res, 400, { message: `Invalid seats: ${invalidSeats.join(", ")}` });
      return;
    }

    const bookedSeats = db.bookings
      .filter((booking) => booking.showtimeId === showtimeId)
      .flatMap((booking) => booking.seats);

    const alreadyBooked = seats.filter((seat) => bookedSeats.includes(seat));

    if (alreadyBooked.length > 0) {
      sendJson(res, 409, { message: `Already booked: ${alreadyBooked.join(", ")}` });
      return;
    }

    const booking = {
      id: randomUUID(),
      code: makeBookingCode(),
      showtimeId,
      customerName,
      email,
      seats,
      total: seats.length * showtime.price,
      createdAt: new Date().toISOString()
    };

    db.bookings.push(booking);
    await writeDb(db);

    sendJson(res, 201, booking);
    return;
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/bookings/")) {
    const bookingId = url.pathname.split("/").at(-1);
    const booking = db.bookings.find((item) => item.id === bookingId);

    if (!booking) {
      sendJson(res, 404, { message: "Booking not found" });
      return;
    }

    sendJson(res, 200, booking);
    return;
  }

  sendJson(res, 404, { message: "API route not found" });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
      return;
    }

    await serveStatic(req, res, url);
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { message: "Something went wrong on the server" });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Movie ticket app running at http://localhost:${port}`);
});
