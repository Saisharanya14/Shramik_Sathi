# Shramik Saathi – Viva & Academic Evaluation Preparation Guide

This guide prepares you to explain every layer of **Shramik Saathi**—from MongoDB Atlas connectivity and Mongoose schemas to `bcryptjs`, JWT authentication, custom middleware, REST APIs, and debugging—during your academic evaluation.

---

## Part A: Core Architectural Explanations

### 1. How Every Backend Folder Works Together
- **`config/` (`db.js`):** Isolates database connection setup. Reads `process.env.MONGO_URI` and connects to the dedicated `shramik_saathi` database before the Express server starts listening.
- **`models/` (`User.js`, `Job.js`, `Application.js`):** Defines Mongoose schemas, field constraints, validation rules, indexes, and model hooks (such as pre-save password hashing).
- **`routes/` (`authRoutes.js`, `userRoutes.js`, `jobRoutes.js`, `applicationRoutes.js`):** Maps HTTP methods and URL paths to middleware chains and controller functions.
- **`middleware/` (`authMiddleware.js`, `roleMiddleware.js`, `validationMiddleware.js`, `errorMiddleware.js`):** Runs cross-cutting checks (rate limiting, JWT verification, role/ownership checks, input validation, 404/error formatting) before or after controllers.
- **`controllers/` (`authController.js`, `userController.js`, `jobController.js`, `applicationController.js`):** Contains the core business logic for each endpoint and calls Mongoose models to read/write MongoDB.
- **`utils/` (`generateToken.js`):** Reusable helper functions independent of Express request/response objects.

### 2. Example Request-Response Workflows

#### Workflow 1: Employer Posts a Job (`POST /api/jobs`)
1. Client sends `POST /api/jobs` with `Authorization: Bearer <jwt>` and JSON job body.
2. `helmet()`, `cors()`, and `express.json({ limit: '100kb' })` process security headers and parse JSON into `req.body`.
3. `protect` (`authMiddleware.js`) extracts the Bearer token, verifies it with `JWT_SECRET`, fetches the `User` from MongoDB, and sets `req.user`.
4. `authorizeRoles('employer')` (`roleMiddleware.js`) checks `req.user.role === 'employer'`; if `'labour'`, immediately returns `403 Forbidden`.
5. `createJobValidation` + `validateRequest` (`validationMiddleware.js`) verify required fields; invalid inputs return `422`.
6. `createJob` (`jobController.js`) creates the `Job` document setting `employer: req.user._id` (ignoring any `employer` field in `req.body`) and returns `201 Created`.

#### Workflow 2: Labourer Applies for a Job (`POST /api/applications/:jobId`)
1. `protect` authenticates the JWT and sets `req.user`.
2. `authorizeRoles('labour')` ensures only labourers can apply (`403` for employers).
3. `applyForJob` verifies `jobId` is a valid ObjectId (`400`), checks the job exists (`404`) and `jobStatus === 'open'` (`400` if closed), checks for an existing application (`409` if duplicate), saves the `Application` in MongoDB, and returns `201 Created`.

---

## Part B: 34 Likely Viva Questions & Answers

### MongoDB & Mongoose
1. **Q: Why do we use MongoDB Atlas instead of storing data in memory or JSON files?**
   **A:** In-memory arrays reset whenever the Node server restarts and cannot support concurrent queries or indexing. MongoDB Atlas provides persistent cloud NoSQL storage, schema-backed querying via Mongoose, unique indexes, and horizontal scalability.

2. **Q: How does `backend/config/db.js` connect to MongoDB Atlas, and why is `app.listen()` called after `connectDB()`?**
   **A:** `connectDB()` reads `process.env.MONGO_URI` and awaits `mongoose.connect(mongoUri, { dbName: 'shramik_saathi' })`. In `server.js`, `startServer()` awaits `connectDB()` before calling `app.listen(PORT)` so the API never accepts requests if the database is unreachable.

3. **Q: What is Mongoose ODM, and why use it over the raw MongoDB driver?**
   **A:** Mongoose is an Object Data Modeling library for Node.js and MongoDB. It gives us structured schemas, built-in validation (`required`, `enum`, `match`, `minlength`), `timestamps`, middleware hooks (`pre('save')`), and `.populate()` to resolve ObjectId references across collections.

4. **Q: How do you ensure data always goes to the `shramik_saathi` database?**
   **A:** We pass `{ dbName: 'shramik_saathi' }` inside `mongoose.connect()` in `config/db.js`, as well as specifying `/shramik_saathi` in `MONGO_URI`. Even if someone omits the database name in the URI, Mongoose still writes to `shramik_saathi`.

5. **Q: How are relationships modeled in MongoDB in this project?**
   **A:** Using Mongoose `ObjectId` references (`ref: 'User'`, `ref: 'Job'`). A `Job` references its `employer` (`User`), and an `Application` references `job` (`Job`), `labourer` (`User`), and `employer` (`User`). We use `.populate()` in controllers to join related details when returning responses.

6. **Q: How do you prevent a labourer from applying to the same job twice?**
   **A:** We use two layers of protection: (1) an explicit `Application.findOne({ job, labourer })` check in `applicationController.js` returning `409 Conflict`, and (2) a database-level partial compound unique index on `{ job: 1, labourer: 1 }` in `Application.js` so concurrent race-condition requests are also blocked by MongoDB (`error.code === 11000`).

7. **Q: Why did you use a `partialFilterExpression` on the Application unique index?**
   **A:** When a labourer deletes their account (`DELETE /api/users/profile`), we anonymize their historical applications by setting `labourer: null` and `isLabourerDeleted: true`. A normal unique index on `{ job, labourer }` would fail if two deleted accounts had applied to the same job (`{ job, null }`). Filtering `{ labourer: { $type: 'objectId' } }` enforces uniqueness only for active non-null user IDs.

### Passwords, `bcryptjs` & JWT Authentication
8. **Q: Why should passwords never be stored in plain text or encrypted with reversible encryption?**
   **A:** If a database is leaked, plain-text or decryptable passwords immediately compromise users' accounts everywhere. Hashing is one-way: even with the database and server code, the original password cannot be recovered.

9. **Q: How does `bcryptjs` work in `User.js`, and what is a salt / work factor?**
   **A:** A salt is random data added to each password before hashing so identical passwords produce different hashes (defeating rainbow tables). The work factor (`12` in `bcrypt.genSalt(12)`) controls $2^{12}$ key-stretching rounds, intentionally slowing down brute-force attacks. During login, `bcrypt.compare(enteredPassword, this.password)` extracts the salt from the stored hash and hashes the candidate password to verify a match.

10. **Q: Why does `User.js` set `select: false` on `password` AND have a `toJSON` transform?**
    **A:** `select: false` ensures normal Mongoose queries (`User.find()`, `User.findById()`) never fetch the password hash from MongoDB unless `.select('+password')` is explicitly requested (as in `loginUser`). The `toJSON` transform and `toSafeObject()` add defense-in-depth so even newly created documents (`User.create()`) strip `password` before sending JSON to the client.

11. **Q: Why does `loginUser` return the exact same `"Invalid phone number or password."` error for both unknown phone numbers and wrong passwords?**
    **A:** Returning `"User not found"` vs `"Wrong password"` lets attackers enumerate which phone numbers have accounts on the platform. A uniform `401` message prevents user enumeration.

12. **Q: What is a JSON Web Token (JWT) and what are its three parts?**
    **A:** A JWT is a compact, URL-safe, digitally signed token with three Base64URL-encoded parts separated by dots (`Header.Payload.Signature`):
    - **Header:** Algorithm (`HS256`) and token type (`JWT`).
    - **Payload:** Claims such as `{ id, role, iat, exp }`. (Note: Payload is encoded, NOT encrypted—never store passwords or secrets in it!)
    - **Signature:** HMAC-SHA256 hash of Header + Payload signed using `process.env.JWT_SECRET`, proving the token has not been tampered with.

13. **Q: How does stateless JWT authentication work compared to server-side sessions?**
    **A:** With server sessions, the server stores session IDs in memory or Redis and looks them up on every request. With JWT, the signed token carries `{ id, role }` and expiration `exp`, so any backend instance with `JWT_SECRET` can verify authenticity without a session store. In `authMiddleware.js`, we still query `User.findById(decoded.id)` so deleted users are rejected immediately.

### Authentication vs Authorization & Middleware
14. **Q: What is the difference between Authentication and Authorization?**
    **A:** **Authentication** (`401 Unauthorized`) verifies *who you are* (validating login credentials or verifying a Bearer JWT in `authMiddleware.protect`). **Authorization** (`403 Forbidden`) verifies *what you are allowed to do* (checking `req.user.role` or resource ownership in `roleMiddleware.js`).

15. **Q: What is Express Middleware and what does `next()` do?**
    **A:** Middleware functions sit in the request-response pipeline with signature `(req, res, next)`. They can inspect/modify `req`/`res`, end the response early (e.g., returning `401` or `403`), or call `next()` to pass control to the next middleware/controller—or `next(err)` to jump straight to `errorHandler`.

16. **Q: Why must `authMiddleware.protect` never trust a user ID or role sent in `req.body`?**
    **A:** An attacker can forge any JSON body (like `{ "employer": "someone_elses_id" }` or `{ "role": "employer" }`). By deriving `req.user` strictly from the cryptographically verified JWT and MongoDB record, clients cannot impersonate other users or escalate privileges.

17. **Q: How does `authorizeResourceOwner` prevent Employer B from editing Employer A's job?**
    **A:** In `roleMiddleware.js`, `authorizeResourceOwner(Job, 'employer', 'id')` loads the `Job` from MongoDB, compares `job.employer.toString()` with `req.user._id.toString()`, and returns `403 Forbidden` if they differ. If they match, it attaches `req.resource = job` for the controller.

18. **Q: Why do we whitelist fields in `updateMyProfile` (`PUT /api/users/profile`)?**
    **A:** Passing `req.body` directly into `findByIdAndUpdate` allows **mass assignment** attacks (for example, a labourer sending `{ "role": "employer" }`). Iterating only over `EDITABLE_PROFILE_FIELDS` ensures sensitive fields like `role` and `password` cannot be overwritten via profile updates.

### REST APIs, CRUD, Validation & Security
19. **Q: What is a REST API, and how do HTTP methods map to CRUD operations?**
    **A:** REST (Representational State Transfer) exposes resources as URLs (`/api/jobs`, `/api/users`) using standard HTTP verbs:
    - **Create** → `POST` (`201 Created`)
    - **Read** → `GET` (`200 OK`)
    - **Update** → `PUT` / `PATCH` (`200 OK`)
    - **Delete** → `DELETE` (`200 OK`)

20. **Q: Explain the HTTP status codes used in Shramik Saathi.**
    **A:** `200` (Success), `201` (Resource created), `400` (Bad request / invalid ObjectId / closed job / bad JSON), `401` (Missing/invalid/expired JWT or bad login), `403` (Authenticated but forbidden role or non-owner), `404` (Resource or route not found), `409` (Duplicate phone number or duplicate application), `422` (Input validation failed), `429` (Rate limit exceeded), `500` (Unhandled server error).

21. **Q: How are database credentials and JWT secrets protected?**
    **A:** Stored exclusively in `backend/.env`, loaded via `dotenv`, and excluded from version control via `.gitignore`. Only placeholder templates exist in `backend/.env.example`.

22. **Q: Why use `express-validator` in addition to Mongoose schema validation?**
    **A:** `express-validator` validates and sanitizes HTTP inputs at the route boundary before hitting the controller or database, returning clean field-level `422` errors immediately without wasting a database round-trip.

23. **Q: Why do we use `helmet`, `cors`, `express.json({ limit: '100kb' })`, and `express-rate-limit`?**
    **A:**
    - `helmet` sets protective HTTP headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options`, etc.).
    - `cors` restricts cross-origin browser API calls to our trusted `CLIENT_URL` (`http://localhost:5173`).
    - `limit: '100kb'` prevents oversized JSON payload Denial-of-Service attacks.
    - `express-rate-limit` limits `/api/auth/login` and `/api/auth/register` requests per IP (`429`) to mitigate brute-force attacks.

24. **Q: How does centralized error handling (`errorMiddleware.js`) protect production deployments?**
    **A:** Registered last in `server.js` with 4 arguments `(err, req, res, next)`, it catches forwarded errors, translates Mongoose/JWT/JSON errors into clean HTTP status codes, and omits `err.stack` and internal `500` error messages whenever `NODE_ENV !== 'development'`.

### Frontend & Integration
25. **Q: How does the React frontend stay authenticated across API calls?**
    **A:** `AuthContext.jsx` stores the JWT and safe user object in `sessionStorage`, and an Axios request interceptor in `services/api.js` automatically adds `Authorization: Bearer <token>` to every outgoing request.

26. **Q: What happens if a user's JWT expires while using the React app?**
    **A:** The Axios response interceptor catches `401` responses (excluding `/auth/login`), clears `sessionStorage`, and dispatches a `shramik-auth-expired` event listened to by `AuthContext`, which logs the user out and redirects them cleanly via `ProtectedRoute`.

27. **Q: What are the security trade-offs of storing JWT in `sessionStorage` vs HTTP-only cookies?**
    **A:** `sessionStorage` clears when the tab closes and keeps our REST API stateless with Bearer headers, but JavaScript-accessible storage is exposed if an XSS flaw occurs. `HttpOnly; Secure; SameSite` cookies prevent JS access (XSS token theft) but require cookie-parsing and CSRF protection.

28. **Q: How does `ProtectedRoute.jsx` enforce role-based navigation on the frontend, and is frontend route protection enough?**
    **A:** `ProtectedRoute` checks `isAuthenticated` and `allowedRoles` (`['labour']` vs `['employer']`), redirecting unauthorized users. However, frontend checks are only for UX—real security is always enforced on the backend by `protect` and `authorizeRoles`.

### Common Debugging Questions
29. **Q: Why must `GET /api/jobs/my-jobs` be registered BEFORE `GET /api/jobs/:id` (and `/profile` before `/:id`)?**
    **A:** Express matches routes in top-to-bottom declaration order. If `/:id` comes first, a request to `/api/jobs/my-jobs` matches `:id = "my-jobs"`, which then fails MongoDB ObjectId validation (`400 Invalid job ID format`).

30. **Q: Why did `querySrv ECONNREFUSED` happen with `mongodb+srv://` on Windows, and how was it fixed?**
    **A:** On some Windows setups, Node.js's `c-ares` DNS library defaults to `127.0.0.1` instead of the OS DNS resolver, failing SRV record lookups. In `config/db.js`, we inspect `dns.getServers()` and fall back to `['8.8.8.8', '1.1.1.1']` in-process when only loopback servers are present.

31. **Q: What causes `Cannot read properties of undefined` or `bcrypt` failure during login if you forget `.select('+password')`?**
    **A:** Because `password` has `select: false` in `User.js`, `User.findOne({ phoneNumber })` returns `user.password === undefined`, causing `bcrypt.compare()` to fail. Adding `.select('+password')` in `loginUser` fixes it.

32. **Q: How do you safely handle regex search in `GET /api/jobs?search=...` without crashing on special characters like `C++` or `(`?**
    **A:** By escaping regex metacharacters using `escapeRegex(str)` (`str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`) before passing the string to `$regex`.

33. **Q: What happens if `errorHandler` only has 3 parameters `(err, req, res)` instead of 4 `(err, req, res, next)`?**
    **A:** Express identifies error-handling middleware specifically by `fn.length === 4`. With only 3 parameters, Express treats it as normal middleware and never invokes it when `next(err)` is called.

34. **Q: Why does Postman or React fail with a CORS error if `CLIENT_URL` doesn't match the frontend URL?**
    **A:** Browsers enforce the Same-Origin Policy and require the backend's `Access-Control-Allow-Origin` header (set by `cors({ origin: process.env.CLIENT_URL })`) to exactly match the frontend origin (`http://localhost:5173`).
