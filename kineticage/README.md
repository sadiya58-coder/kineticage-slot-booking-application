# KineticAge — Senior Wellness & Mobility Slot Booking Platform

A complete, production-ready **MERN** stack application for booking senior
wellness services (Senior Yoga, Physiotherapy, Mobility Training, Balance
Improvement, Home Consultation, and more) with real-time slot availability,
secure JWT authentication, and atomic (ACID) booking transactions.

---

## Tech Stack

| Layer      | Technology                                                        |
|------------|--------------------------------------------------------------------|
| Frontend   | React 18 (Vite), React Router v6, Axios, plain CSS design system  |
| Backend    | Node.js, Express.js                                                |
| Database   | MongoDB + Mongoose (with multi-document ACID transactions)        |
| Auth       | JWT (access token) + bcrypt password hashing                       |
| Security   | Helmet, CORS, rate limiting, express-validator                     |

---

## Project Structure

```
kineticage/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection
│   │   ├── controllers/     # Route handlers (business logic)
│   │   ├── middleware/      # auth, error handling, validation
│   │   ├── models/          # Mongoose schemas (User, Service, Slot, Booking, Payment)
│   │   ├── routes/          # Express routers
│   │   ├── seed/            # Seed data + seed script
│   │   ├── utils/           # ApiError, ApiResponse, asyncHandler, JWT, date helpers
│   │   └── app.js           # Express app assembly
│   ├── server.js            # Entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance + typed API service functions
│   │   ├── components/      # Navbar, Footer, ProtectedRoute, Home sections
│   │   ├── context/         # AuthContext (global auth state)
│   │   ├── pages/           # Home, Login, Register, BookingFlow, Dashboard, NotFound
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css        # Full design system
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
├── DATABASE_SCHEMA.md
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18 or later
- **npm** v9 or later
- **MongoDB** v6+ running as a **replica set** (required for multi-document
  transactions — see below)

### Running MongoDB as a single-node replica set (for transactions)

Transactions require a replica set even for local development. The
easiest way:

```bash
# 1. Start mongod with replication enabled
mongod --replSet rs0 --dbpath /path/to/your/data/db

# 2. In a separate terminal, initiate the replica set (one-time setup)
mongosh --eval "rs.initiate()"
```

Alternatively, use a free **MongoDB Atlas** cluster (Atlas clusters are
replica sets by default, so transactions work out of the box) and paste
the connection string into `MONGO_URI`.

---

## Setup Instructions

### 1. Clone / unzip the project

```bash
cd kineticage
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
npm install
npm run seed        # Populates services + next-3-days slots + demo users
npm run dev          # Starts the API on http://localhost:5000
```

**Demo accounts created by the seed script:**

| Role  | Email                | Password     |
|-------|-----------------------|--------------|
| User  | demo@kineticage.com   | Demo@1234    |
| Admin | admin@kineticage.com  | Admin@1234   |

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev          # Starts the app on http://localhost:5173
```

The Vite dev server proxies `/api/*` requests to `http://localhost:5000`
(configured in `vite.config.js`), so no CORS configuration is needed in
development.

### 4. Open the app

Visit **http://localhost:5173** in your browser.

---

## Available Scripts

### Backend (`/backend`)
| Command              | Description                                |
|----------------------|----------------------------------------------|
| `npm run dev`        | Start with nodemon (auto-restart)            |
| `npm start`          | Start in production mode                      |
| `npm run seed`       | Seed services, slots, and demo users          |
| `npm run seed:destroy` | Wipe all collections                        |

### Frontend (`/frontend`)
| Command           | Description                     |
|--------------------|----------------------------------|
| `npm run dev`      | Start Vite dev server            |
| `npm run build`    | Production build → `dist/`       |
| `npm run preview`  | Preview the production build     |

---

## Core Features

- **Authentication:** JWT + bcrypt, register/login/logout, protected routes on both frontend and backend.
- **Booking requires login:** Users can browse services & slots freely, but must log in at the final step to confirm a booking (state is preserved across the redirect).
- **Home page:** Hero, About, Services, How It Works, Testimonials, FAQ, Contact — all in a senior-friendly, high-contrast, large-type design.
- **3-day booking window:** Slots are only ever shown/bookable for the next 3 days (configurable via `SLOT_LOOKAHEAD_DAYS`).
- **Full booking flow:** Select Service → Select Date → Select Time Slot → Login (if needed) → Review → Payment Method (Prepaid/COD) → Confirm.
- **User Dashboard:** Upcoming bookings, past bookings/history, payment history, profile management, password change, and booking cancellation.
- **Atomic bookings:** Slot reservation, booking creation, and payment record creation all happen inside a single MongoDB transaction — if any step fails, everything rolls back.
- **Duplicate/double-booking prevention:** Enforced at both the application layer (atomic conditional update) and the database layer (unique indexes).

---

## REST API Reference

Base URL: `http://localhost:5000/api`

### Auth (`/auth`)
| Method | Endpoint         | Access  | Description               |
|--------|-------------------|---------|-----------------------------|
| POST   | `/auth/register`  | Public  | Register a new user          |
| POST   | `/auth/login`     | Public  | Login, returns JWT           |
| POST   | `/auth/logout`    | Private | Clears auth cookie           |
| GET    | `/auth/me`        | Private | Get current logged-in user   |

### Services (`/services`)
| Method | Endpoint              | Access        | Description             |
|--------|------------------------|---------------|---------------------------|
| GET    | `/services`            | Public        | List all active services   |
| GET    | `/services/:idOrSlug`  | Public        | Get one service             |
| POST   | `/services`            | Admin         | Create a service             |
| PUT    | `/services/:id`        | Admin         | Update a service             |
| DELETE | `/services/:id`        | Admin         | Deactivate a service          |

### Slots (`/slots`)
| Method | Endpoint                          | Access | Description                                  |
|--------|-------------------------------------|--------|--------------------------------------------------|
| GET    | `/slots?service=<idOrSlug>&date=`   | Public | Available slots (next 3 days), grouped by date   |
| GET    | `/slots/:id`                        | Public | Get a single slot                                 |

### Bookings (`/bookings`) — all require login
| Method | Endpoint              | Description                                  |
|--------|-------------------------|--------------------------------------------------|
| POST   | `/bookings`             | Create a booking (atomic transaction)             |
| GET    | `/bookings/my?type=`    | `upcoming` \| `past` \| `all` bookings for the user |
| GET    | `/bookings/:id`         | Get a single booking                               |
| PATCH  | `/bookings/:id/cancel`  | Cancel a booking (releases the slot atomically)    |

### Payments (`/payments`) — all require login
| Method | Endpoint                 | Access | Description                       |
|--------|----------------------------|--------|--------------------------------------|
| GET    | `/payments/my`             | User   | Payment history for the user          |
| GET    | `/payments/:id`            | User   | Get a single payment                   |
| PATCH  | `/payments/:id/mark-paid`  | Admin  | Mark a COD payment as collected/paid   |

### Users (`/users`) — all require login
| Method | Endpoint                    | Description                        |
|--------|-------------------------------|---------------------------------------|
| GET    | `/users/profile`              | Get profile                            |
| PUT    | `/users/profile`              | Update profile                         |
| PUT    | `/users/change-password`      | Change password                        |
| GET    | `/users/dashboard-summary`    | Booking/payment counts for the dashboard |

---

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for the full list.
Key variables:

**Backend**
- `MONGO_URI` — MongoDB connection string (replica set required for transactions)
- `JWT_SECRET` — long random string used to sign tokens
- `CLIENT_URL` — allowed CORS origin(s), comma-separated
- `SLOT_LOOKAHEAD_DAYS` — how many days ahead slots are bookable (default `3`)

**Frontend**
- `VITE_API_BASE_URL` — base URL for API calls (defaults to `/api`, proxied in dev)

---

## Security Notes

- Passwords are hashed with bcrypt (10 salt rounds) and never returned in API responses.
- JWTs are issued on login/register and sent both as an httpOnly cookie and in the response body (the frontend also stores the token in `localStorage` as a fallback for cross-origin dev setups).
- All mutating booking/payment/profile routes are protected by the `protect` middleware, which verifies the JWT and attaches the authenticated user to the request.
- Rate limiting (`express-rate-limit`) and `helmet` security headers are applied globally.
- All user input on auth routes is validated with `express-validator`.

---

## License

MIT — provided as a complete reference implementation for KineticAge.
