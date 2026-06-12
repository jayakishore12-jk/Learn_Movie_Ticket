const root = document.querySelector("#root");

const state = {
  movies: [],
  showtimes: [],
  seats: [],
  selectedMovieId: "",
  selectedShowtimeId: "",
  selectedSeats: [],
  booking: null,
  error: "",
  loading: true
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  hour: "numeric",
  minute: "2-digit"
});

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "API request failed");
  }

  return data;
}

function setState(nextState) {
  Object.assign(state, nextState);
  render();
}

async function loadMovies() {
  try {
    const movies = await request("/api/movies");
    state.movies = movies;
    state.selectedMovieId = movies[0]?.id || "";
    await loadShowtimes();
  } catch (error) {
    setState({ error: error.message });
  } finally {
    setState({ loading: false });
  }
}

async function loadShowtimes() {
  if (!state.selectedMovieId) {
    return;
  }

  try {
    const showtimes = await request(`/api/showtimes?movieId=${state.selectedMovieId}`);
    state.showtimes = showtimes;
    state.selectedShowtimeId = showtimes[0]?.id || "";
    state.selectedSeats = [];
    state.booking = null;
    await loadSeats();
  } catch (error) {
    setState({ error: error.message });
  }
}

async function loadSeats() {
  if (!state.selectedShowtimeId) {
    state.seats = [];
    return;
  }

  try {
    state.seats = await request(`/api/seats?showtimeId=${state.selectedShowtimeId}`);
    state.selectedSeats = [];
    state.booking = null;
  } catch (error) {
    setState({ error: error.message });
  }
}

async function chooseMovie(movieId) {
  state.selectedMovieId = movieId;
  await loadShowtimes();
  render();
}

async function chooseShowtime(showtimeId) {
  state.selectedShowtimeId = showtimeId;
  await loadSeats();
  render();
}

function toggleSeat(seatId) {
  const seat = state.seats.find((item) => item.id === seatId);

  if (!seat || seat.isBooked) {
    return;
  }

  state.selectedSeats = state.selectedSeats.includes(seatId)
    ? state.selectedSeats.filter((id) => id !== seatId)
    : [...state.selectedSeats, seatId];

  render();
}

async function submitBooking(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);

  try {
    const booking = await request("/api/bookings", {
      method: "POST",
      body: JSON.stringify({
        customerName: form.get("customerName"),
        email: form.get("email"),
        seats: state.selectedSeats,
        showtimeId: state.selectedShowtimeId
      })
    });

    state.booking = booking;
    await loadSeats();
    state.booking = booking;
    render();
  } catch (error) {
    setState({ error: error.message });
  }
}

function groupSeats() {
  return state.seats.reduce((rows, seat) => {
    const row = seat.id.charAt(0);
    rows[row] = [...(rows[row] || []), seat];
    return rows;
  }, {});
}

function render() {
  if (state.loading) {
    root.innerHTML = `
      <main class="center-screen">
        <span class="loader"></span>
        <span>Loading movies</span>
      </main>
    `;
    return;
  }

  const selectedMovie = state.movies.find((movie) => movie.id === state.selectedMovieId);
  const selectedShowtime = state.showtimes.find((showtime) => showtime.id === state.selectedShowtimeId);
  const total = selectedShowtime ? state.selectedSeats.length * selectedShowtime.price : 0;
  const rows = groupSeats();

  root.innerHTML = `
    <main class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-icon">MT</span>
          <div>
            <strong>Movie Ticket</strong>
            <span>Full-stack learning app</span>
          </div>
        </div>

        <nav class="movie-list" aria-label="Movies">
          ${state.movies
            .map(
              (movie) => `
                <button class="movie-link ${movie.id === state.selectedMovieId ? "active" : ""}" data-movie-id="${movie.id}" type="button">
                  <img src="${movie.poster}" alt="" />
                  <span>
                    <strong>${movie.title}</strong>
                    <small>${movie.genre} | ${movie.rating}</small>
                  </span>
                </button>
              `
            )
            .join("")}
        </nav>
      </aside>

      <section class="workspace">
        ${state.error ? `<div class="notice" role="alert">${state.error}</div>` : ""}

        ${
          selectedMovie
            ? `
              <div class="movie-panel">
                <div class="poster-wrap">
                  <img src="${selectedMovie.poster}" alt="${selectedMovie.title}" />
                </div>

                <div class="movie-copy">
                  <div class="eyebrow">
                    <span class="tiny-icon">T</span>
                    ${selectedMovie.genre} | ${selectedMovie.runtime} min | ${selectedMovie.rating}
                  </div>
                  <h1>${selectedMovie.title}</h1>
                  <p>${selectedMovie.summary}</p>
                </div>
              </div>
            `
            : ""
        }

        <div class="booking-grid">
          <section class="tool-panel">
            <div class="panel-heading">
              <div>
                <h2>Showtimes</h2>
                <p>Pick when you want to watch.</p>
              </div>
              <span class="panel-icon">C</span>
            </div>

            <div class="showtime-list">
              ${state.showtimes
                .map(
                  (showtime) => `
                    <button class="showtime ${showtime.id === state.selectedShowtimeId ? "active" : ""}" data-showtime-id="${showtime.id}" type="button">
                      <strong>${timeFormatter.format(new Date(showtime.startsAt))}</strong>
                      <span>${showtime.auditorium}</span>
                      <small>${currency.format(showtime.price)}</small>
                    </button>
                  `
                )
                .join("")}
            </div>
          </section>

          <section class="tool-panel seat-panel">
            <div class="panel-heading">
              <div>
                <h2>Seats</h2>
                <p>${state.selectedSeats.length} selected</p>
              </div>
              <span class="panel-icon">S</span>
            </div>

            <div class="screen">SCREEN</div>

            <div class="seat-map">
              ${Object.entries(rows)
                .map(
                  ([row, seats]) => `
                    <div class="seat-row">
                      <span>${row}</span>
                      ${seats
                        .map(
                          (seat) => `
                            <button
                              aria-label="Seat ${seat.id}"
                              class="seat ${seat.isBooked ? "booked" : ""} ${state.selectedSeats.includes(seat.id) ? "selected" : ""}"
                              ${seat.isBooked ? "disabled" : ""}
                              data-seat-id="${seat.id}"
                              title="${seat.isBooked ? "Booked" : `Select ${seat.id}`}"
                              type="button"
                            >
                              ${seat.id.slice(1)}
                            </button>
                          `
                        )
                        .join("")}
                    </div>
                  `
                )
                .join("")}
            </div>

            <div class="legend">
              <span><i class="dot available"></i>Available</span>
              <span><i class="dot chosen"></i>Selected</span>
              <span><i class="dot taken"></i>Booked</span>
            </div>
          </section>

          <section class="tool-panel checkout-panel">
            <div class="panel-heading">
              <div>
                <h2>Checkout</h2>
                <p>Finish the booking through the API.</p>
              </div>
              <span class="panel-icon">P</span>
            </div>

            <div class="summary-line">
              <span>Seats</span>
              <strong>${state.selectedSeats.length ? state.selectedSeats.join(", ") : "None"}</strong>
            </div>
            <div class="summary-line">
              <span>Total</span>
              <strong>${currency.format(total)}</strong>
            </div>

            <form class="checkout-form">
              <label>
                Name
                <input name="customerName" placeholder="Jaya" required type="text" />
              </label>
              <label>
                Email
                <input name="email" placeholder="jaya@example.com" required type="email" />
              </label>

              <button class="primary-action" ${state.selectedSeats.length ? "" : "disabled"} type="submit">
                <span class="button-icon">B</span>
                Book Tickets
              </button>
            </form>

            ${
              state.booking
                ? `
                  <div class="success-box">
                    <strong>Booking confirmed</strong>
                    <span>${state.booking.code}</span>
                    <small>${state.booking.seats.join(", ")} | ${currency.format(state.booking.total)}</small>
                  </div>
                `
                : ""
            }

            <button class="ghost-action" data-refresh-seats type="button">
              <span class="button-icon">R</span>
              Refresh Seats
            </button>
          </section>
        </div>
      </section>
    </main>
  `;

  document.querySelectorAll("[data-movie-id]").forEach((button) => {
    button.addEventListener("click", () => chooseMovie(button.dataset.movieId));
  });

  document.querySelectorAll("[data-showtime-id]").forEach((button) => {
    button.addEventListener("click", () => chooseShowtime(button.dataset.showtimeId));
  });

  document.querySelectorAll("[data-seat-id]").forEach((button) => {
    button.addEventListener("click", () => toggleSeat(button.dataset.seatId));
  });

  document.querySelector(".checkout-form")?.addEventListener("submit", submitBooking);

  document.querySelector("[data-refresh-seats]")?.addEventListener("click", async () => {
    await loadSeats();
    render();
  });
}

loadMovies();
