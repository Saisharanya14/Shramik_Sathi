# Shramik Saathi – A Smart Labour Job Matching Platform

## 1. Project Introduction

**Shramik Saathi** is a full-stack web application designed to connect daily-wage labourers directly with local employers such as contractors, farmers, rice mills, water plants, factories, and retail shops. It replaces informal middlemen with structured job discovery, skill and location-based filtering, custom JWT authentication, role-based access control, and transparent application tracking.

---

## 2. Project Objectives

- Provide separate, role-tailored workflows for **Labourers (`labour`)** and **Employers (`employer`)**.
- Implement custom backend authentication and authorization from scratch (no third-party auth providers).
- Persist all user profiles, job postings, and job applications in a dedicated MongoDB Atlas database (`shramik_saathi`).
- Enforce strict ownership, validation, rate limiting, and security headers across every REST endpoint.
- Deliver a responsive, accessible React frontend connected end-to-end to the REST APIs.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, JavaScript (JSX), CSS3, Axios, React Router DOM v7 |
| **Backend** | Node.js, Express.js, JavaScript |
| **Database** | MongoDB Atlas, Mongoose ODM v8 |
| **Auth & Security** | `bcryptjs`, `jsonwebtoken` (JWT), `express-validator`, `helmet`, `cors`, `express-rate-limit`, `dotenv` |
| **API Testing** | Postman Collection v2.1 (`postman/Shramik_Saathi.postman_collection.json`) |

---

## 4. System Architecture

```text
+-----------------------+        HTTP / JSON (Axios)        +-------------------------------------+
|   React + Vite UI     |  -------------------------------> |        Express.js REST Server       |
|  (AuthContext, Pages) |  <------------------------------- |  helmet -> cors -> express.json()   |
+-----------------------+      Authorization: Bearer JWT    +------------------+------------------+
                                                                               |
                                                                               v
                                                            +------------------+------------------+
                                                            |           Route Modules             |
                                                            | /api/auth, /api/users,              |
                                                            | /api/jobs, /api/applications        |
                                                            +------------------+------------------+
                                                                               |
                                                                               v
                                                            +------------------+------------------+
                                                            |        Middleware Pipeline          |
                                                            | authRateLimiter -> protect (JWT)    |
                                                            | -> authorizeRoles / Owner           |
                                                            | -> express-validator (422)          |
                                                            +------------------+------------------+
                                                                               |
                                                                               v
                                                            +------------------+------------------+
                                                            |            Controllers              |
                                                            | auth, user, job, application        |
                                                            +------------------+------------------+
                                                                               |
                                                                               v
                                                            +------------------+------------------+
                                                            |      Mongoose ODM & Models          |
                                                            |   User, Job, Application            |
                                                            +------------------+------------------+
                                                                               |
                                                                               v
                                                            +------------------+------------------+
                                                            |  MongoDB Atlas (shramik_saathi)     |
                                                            +-------------------------------------+
```

---

## 5. Folder Structure

```text
shramik-saathi/
├── backend/
│   ├── config/
│   │   └── db.js                        # Mongoose connection to MongoDB Atlas (shramik_saathi)
│   ├── controllers/
│   │   ├── authController.js            # Register & Login logic
│   │   ├── userController.js            # Profile get, update, public view, delete
│   │   ├── jobController.js             # Job CRUD, search, filtering, pagination
│   │   └── applicationController.js     # Apply, track, accept/reject applications
│   ├── middleware/
│   │   ├── authMiddleware.js            # JWT Bearer verification (`protect`)
│   │   ├── roleMiddleware.js            # RBAC (`authorizeRoles`, `authorizeResourceOwner`, `authorizeSelf`)
│   │   ├── validationMiddleware.js      # express-validator 422 formatter
│   │   └── errorMiddleware.js           # 404 handler & centralized error handler
│   ├── models/
│   │   ├── User.js                      # User schema + bcryptjs pre-save hashing
│   │   ├── Job.js                       # Job schema + indexes
│   │   └── Application.js               # Application schema + duplicate-prevention index
│   ├── routes/
│   │   ├── authRoutes.js                # /api/auth/* + authRateLimiter
│   │   ├── userRoutes.js                # /api/users/*
│   │   ├── jobRoutes.js                 # /api/jobs/*
│   │   └── applicationRoutes.js         # /api/applications/*
│   ├── utils/
│   │   └── generateToken.js             # JWT signing helper
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js                        # Express bootstrap + DB-first startup
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/                  # Navbar, Footer, ProtectedRoute, JobCard, StatusBadge, AlertBanner, LoadingSpinner
│   │   ├── context/                     # AuthContext.jsx
│   │   ├── hooks/                       # useAuth.js
│   │   ├── pages/                       # 11 pages (Landing, Register, Login, Dashboards, Find/Details/Post/Manage Jobs, Applications, Profile)
│   │   ├── services/                    # api.js (Axios), authService.js, userService.js, jobService.js, applicationService.js
│   │   ├── styles/                      # global.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── postman/
│   ├── Shramik_Saathi.postman_collection.json
│   └── README.md
├── INDIVIDUAL_CONTRIBUTION.md
├── VIVA_PREPARATION.md
├── .gitignore
└── README.md
```

---

## 6. MongoDB Atlas Configuration

1. Log in to **MongoDB Atlas** and create/select your cluster.
2. **Database Access:** Go to **Security → Database Access → Add New Database User**, create a username/password with `readWriteAnyDatabase` (or `readWrite` on `shramik_saathi`). URL-encode any special characters in the password.
3. **Network Access:** Go to **Security → Network Access → Add IP Address** and add your current IP address (or `0.0.0.0/0` temporarily for academic demo testing).
4. **Database Selection:** `backend/config/db.js` passes `{ dbName: 'shramik_saathi' }` to `mongoose.connect()`, guaranteeing all collections (`users`, `jobs`, `applications`) are created inside `shramik_saathi`.
5. **Windows SRV DNS Handling:** On some Windows + Node.js setups, Node's `c-ares` resolver defaults to `127.0.0.1` and fails `mongodb+srv://` lookups with `querySrv ECONNREFUSED`. `config/db.js` automatically detects loopback-only DNS servers and configures `['8.8.8.8', '1.1.1.1']` in-process when needed.

---

## 7. Environment Variable Setup

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and set your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/shramik_saathi?retryWrites=true&w=majority
JWT_SECRET=<64-byte-random-hex-secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env` (optional; defaults to `http://localhost:5000/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Rule:** `.env` files are listed in `.gitignore` and must never be committed to GitHub.

---

## 8. Installation Commands

From the project root (`shramik-saathi/`):

```powershell
# Install backend dependencies
npm --prefix backend install

# Install frontend dependencies
npm --prefix frontend install
```

---

## 9. Backend Startup Instructions

```powershell
# Development mode (auto-restarts on file changes via nodemon)
npm --prefix backend run dev

# Production mode
npm --prefix backend start
```

Verify in browser or Postman: `GET http://localhost:5000/api/health` → confirms `database.status: "connected"` and `database.name: "shramik_saathi"`.

---

## 10. Frontend Startup Instructions

In a separate terminal from `shramik-saathi/`:

```powershell
npm --prefix frontend run dev
```

Open `http://localhost:5173` in your browser.

---

## 11. API Endpoint Documentation

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server and MongoDB Atlas connection status |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Register a `labour` or `employer` user (`201`, `409` duplicate phone, `422` validation) |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Verify phone & password via `bcryptjs` and return JWT + safe user (`200`, `401` invalid) |

### User Profile CRUD (`/api/users`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Private (JWT) | Get authenticated user's full safe profile |
| `PUT` | `/api/users/profile` | Private (JWT) | Update whitelisted profile fields (prevents role escalation) |
| `DELETE` | `/api/users/profile` | Private (JWT) | Delete user account, close owned open jobs, anonymize applications |
| `GET` | `/api/users/:id` | Private (JWT) | View permitted public profile fields (excludes private PII) |

### Job Management CRUD (`/api/jobs`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/jobs` | Private (`employer`) | Create a new job posting (`201`) |
| `GET` | `/api/jobs` | Public | List open jobs with `category`, `location`, `pincode`, `minWage`, `maxWage`, `search`, `page`, `limit` |
| `GET` | `/api/jobs/my-jobs` | Private (`employer`) | List jobs posted by the authenticated employer |
| `GET` | `/api/jobs/:id` | Public | Get details of a single job |
| `PUT` | `/api/jobs/:id` | Private (`employer` owner) | Update or close/reopen an owned job (`403` if another employer) |
| `DELETE` | `/api/jobs/:id` | Private (`employer` owner) | Delete an owned job and its applications (`403` if another employer) |

### Job Applications (`/api/applications`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/applications/:jobId` | Private (`labour`) | Apply to an open job (`201`, `400` if closed, `409` if duplicate) |
| `GET` | `/api/applications/my-applications` | Private (`labour`) | View applications submitted by the logged-in labourer |
| `GET` | `/api/applications/received` | Private (`employer`) | View applications received for the logged-in employer's jobs |
| `PUT` | `/api/applications/:id/status` | Private (`employer` owner) | Accept or reject an application for an owned job |

---

## 12. Authentication Workflow

1. **Registration (`POST /api/auth/register`):** Input is validated by `express-validator`. Duplicate `phoneNumber` returns `409 Conflict`. Before saving, `UserSchema.pre('save')` generates a bcrypt salt with cost factor `12` and hashes `password`. Password hashes are excluded from responses via `select: false` and `toJSON`/`toSafeObject()`.
2. **Login (`POST /api/auth/login`):** Controller fetches the user with `.select('+password')`, verifies the password with `bcrypt.compare()`, and returns the same generic `401` message (`"Invalid phone number or password."`) on failure to prevent account enumeration. On success, `generateToken(user._id, user.role)` signs a JWT with `JWT_SECRET` and `JWT_EXPIRES_IN`.
3. **Frontend Storage Trade-off:** The React app attaches the JWT via Axios's `Authorization: Bearer <token>` header from `sessionStorage` (tab-scoped, never placed in URLs). Using `HttpOnly; Secure; SameSite` cookies protects tokens from XSS reads at the cost of requiring CSRF protection; our Bearer strategy pairs `sessionStorage` with React's XSS-escaping and automatic `401` session clearing.

---

## 13. Authorization Workflow

- `protect` (`authMiddleware.js`) verifies the Bearer JWT signature and loads the user from MongoDB into `req.user` (never trusting client-supplied IDs or roles).
- `authorizeRoles(...roles)` (`roleMiddleware.js`) enforces role permissions (`employer` vs `labour`), returning `403 Forbidden` on mismatch.
- `authorizeResourceOwner(Model, ownerField, paramName)` fetches the target `Job` or `Application`, verifies `resource[ownerField].toString() === req.user._id.toString()`, and returns `403 Forbidden` if another user attempts to modify or delete it.

---

## 14. Middleware Explanation

- **Security & Parsing (`server.js`):** `helmet()` sets protective HTTP headers; `cors()` restricts origin to `CLIENT_URL`; `express.json({ limit: '100kb' })` caps payload sizes.
- **Rate Limiting (`authRoutes.js`):** `express-rate-limit` caps `/register` and `/login` attempts per IP (`429 Too Many Requests`).
- **Validation (`validationMiddleware.js`):** Formats `express-validator` failures as `422 Validation Error`.
- **Error Handling (`errorMiddleware.js`):** `notFound` catches unmatched routes (`404`), and `errorHandler` maps `CastError` (`400`), `ValidationError` (`422`), duplicate key `11000` (`409`), and JWT errors (`401`), while hiding stack traces and internal messages in production.

---

## 15. Database Schema Explanation

- **`User`:** `fullName`, unique 10-digit `phoneNumber`, optional `email`, hashed `password` (`select: false`), `dateOfBirth`, `gender`, `role` (`'labour' | 'employer'`), `skills[]`, `experience`, `location`, `village`, `district`, `state`, `pincode`, `profileImage`, `timestamps`. Indexed on `{ role: 1, pincode: 1 }`.
- **`Job`:** `title`, `category`, `description`, `requiredSkills[]`, `employer` (ref `User`), `location`, `village`, `district`, `pincode`, `dailyWage`, `numberOfWorkers`, `workDuration`, `contactNumber`, `jobStatus` (`'open' | 'closed'`), `timestamps`. Indexed on `{ jobStatus: 1, createdAt: -1 }`, `{ employer: 1, createdAt: -1 }`, and `{ category: 1, pincode: 1, dailyWage: 1 }`.
- **`Application`:** `job` (ref `Job`), `labourer` (ref `User`), `employer` (ref `User`), `applicationStatus` (`'pending' | 'accepted' | 'rejected'`), `note`, anonymization flags (`isLabourerDeleted`, `isEmployerDeleted`), `appliedAt`, `timestamps`. Enforces duplicate prevention via a partial unique index on `{ job: 1, labourer: 1 }` (`partialFilterExpression: { labourer: { $type: 'objectId' } }`).

---

## 16. Postman Testing Instructions

See [postman/README.md](./postman/README.md) and import [postman/Shramik_Saathi.postman_collection.json](./postman/Shramik_Saathi.postman_collection.json) into Postman to run all 28 automated test assertions.
