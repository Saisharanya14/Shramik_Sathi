# Shramik Saathi – Deployment Readiness Audit & Checklist

This document records the 13-point deployment readiness audit of `shramik-saathi/`, the issues identified, the non-breaking fixes applied, and the exact steps required before going live.

---

## 1. Deployment Audit Summary (13-Point Check)

| # | Check Area | Audit Finding | Status |
| --- | --- | --- | --- |
| 1 | **Folder Locations** | Clean monorepo split: `backend/` and `frontend/` with independent `package.json` files. | Ready |
| 2 | **`package.json` Files** | Scripts (`start`, `dev`, `build`) were valid, but neither `package.json` declared `"engines": { "node": ">=18.0.0" }`, and `frontend/` lacked SPA rewrite rules (`_redirects` / `vercel.json`) for deep React Router URLs. | Fixed |
| 3 | **Backend Startup Command** | `npm start` (`node server.js`) connects to MongoDB Atlas before listening. | Ready |
| 4 | **`process.env.PORT`** | `backend/server.js` reads `const PORT = process.env.PORT \|\| 5000`. | Ready |
| 5 | **Listen on `0.0.0.0`** | `app.listen(PORT, ...)` omitted `'0.0.0.0'`. Updated to `app.listen(PORT, '0.0.0.0', ...)` for container/PaaS compatibility. | Fixed |
| 6 | **MongoDB Atlas Config** | `config/db.js` uses `process.env.MONGO_URI` and enforces `dbName: 'shramik_saathi'`. Production cloud hosts (Render/Railway) use dynamic outbound IPs, so Atlas Network Access must allow `0.0.0.0/0`. | Action Required Before Deploy |
| 7 | **Environment Variables** | `backend/.env` has `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` set for localhost. For production, `NODE_ENV=production`, `CLIENT_URL=<deployed-frontend-url>`, and `VITE_API_URL=<deployed-backend-url>/api` must be set in host dashboards. | Action Required Before Deploy |
| 8 | **Frontend Localhost URLs** | `frontend/src/services/api.js` falls back to `http://localhost:5000/api` if `VITE_API_URL` is unset at build time. Added an explicit `console.error` production guard when `VITE_API_URL` is missing, while preserving localhost fallback. | Fixed (+ Host Env Required) |
| 9 | **CORS & Reverse Proxy** | `server.js` only accepted a single `CLIENT_URL` string (sensitive to trailing slashes) and lacked `app.set('trust proxy', 1)` needed by `express-rate-limit` behind cloud reverse proxies. Updated `server.js` to support comma-separated normalized origins and `trust proxy = 1`. | Fixed |
| 10 | **JWT Authentication in Production** | Uses stateless `Authorization: Bearer <token>` headers (works cleanly across separate frontend/backend domains without third-party cookie blocking). Requires HTTPS and a strong `JWT_SECRET` in production. | Ready (Use HTTPS) |
| 11 | **`.env` Excluded from Git** | `.gitignore` and `backend/.gitignore` exclude `.env`. Added `frontend/.gitignore` for standalone frontend pushes. Note: `.git` is not initialized yet in `shramik-saathi/`. | Fixed (+ Init Git Before Push) |
| 12 | **Frontend Production Build** | Verified `npm --prefix frontend run build` outputs `dist/` cleanly with `_redirects` included. | Ready |
| 13 | **File Uploads & Static Assets** | No local disk `multer` uploads exist (ephemeral cloud filesystems would wipe local files anyway). `User.profileImage` stores external URLs validated with `isURL()`. If rendered in `<img>` tags later, configure Helmet CSP `imgSrc` or cloud storage (Cloudinary/S3). | Ready |

---

## 2. Issues Found & Exact Fixes Applied

1. **Added `app.set('trust proxy', 1)` in `backend/server.js`**
   - *Why:* Cloud platforms (Render, Railway, Fly.io, Heroku) terminate HTTPS at a reverse proxy and pass `X-Forwarded-For`. Without `trust proxy`, `express-rate-limit` throws a validation warning/error and rate-limits all users under one proxy IP.
2. **Upgraded CORS handling in `backend/server.js`**
   - *Why:* Supports comma-separated origins in `CLIENT_URL` (e.g., `https://shramik-saathi.vercel.app,http://localhost:5173`), strips trailing slashes, and allows non-browser health probes (`!origin`).
3. **Bound Express to `'0.0.0.0'` in `backend/server.js`**
   - *Why:* `app.listen(PORT, '0.0.0.0', ...)` ensures IPv4 container health checks reach the Express server reliably.
4. **Added `"engines": { "node": ">=18.0.0" }` to `backend/package.json` and `frontend/package.json`**
   - *Why:* Ensures PaaS buildpacks use Node 18+ (compatible with Mongoose 8 and Vite 6).
5. **Added SPA rewrite configs (`frontend/public/_redirects` and `frontend/vercel.json`)**
   - *Why:* Prevents HTTP `404` when users refresh nested React Router routes like `/jobs/:id` or `/labour/dashboard` in production.
6. **Added production missing-env warning in `frontend/src/services/api.js` and created `frontend/.gitignore`**
   - *Why:* Surfaces missing `VITE_API_URL` immediately in production builds and protects `frontend/.env` / `dist/` if `frontend/` is pushed independently.

---

## 3. Pre-Deployment Checklist (Complete Before Going Live)

### A. Git & Secret Hygiene
- [ ] Run `git init` in `shramik-saathi/` (if not already a Git repo) and run `git status` to verify `backend/.env`, `frontend/.env`, and `node_modules/` are **not** tracked.
- [ ] Never copy `backend/.env` credentials into READMEs, frontend code, or Git commits.

### B. MongoDB Atlas Setup
- [ ] Open **MongoDB Atlas → Security → Network Access**.
- [ ] Add `0.0.0.0/0` (Allow Access from Anywhere) so your hosted backend (which has dynamic cloud IPs) can connect to `cluster0.kgrddkc.mongodb.net`.
- [ ] Confirm your database user has read/write access to `shramik_saathi`.

### C. Backend Deployment (e.g., Render / Railway)
- [ ] Set **Root Directory** to `backend`.
- [ ] Set **Build Command** to `npm install`.
- [ ] Set **Start Command** to `npm start`.
- [ ] Configure Environment Variables in the host dashboard:
  - `NODE_ENV=production`
  - `MONGO_URI=<your-mongodb-atlas-uri>`
  - `JWT_SECRET=<your-strong-random-secret>`
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_URL=https://<your-frontend-domain>` (comma-separated if multiple)

### D. Frontend Deployment (e.g., Vercel / Netlify / Render Static)
- [ ] Set **Root Directory** to `frontend`.
- [ ] Set **Build Command** to `npm run build`.
- [ ] Set **Output Directory** to `dist`.
- [ ] Configure Environment Variable **before building**:
  - `VITE_API_URL=https://<your-backend-domain>/api`

### E. Post-Deployment Smoke Test
- [ ] Visit `https://<your-backend-domain>/api/health` → confirm `200 OK` and `database.status: "connected"`, `database.name: "shramik_saathi"`.
- [ ] Open `https://<your-frontend-domain>/jobs` → confirm jobs load without CORS errors in browser DevTools.
- [ ] Refresh `https://<your-frontend-domain>/login` directly in the browser address bar → confirm no `404` (SPA rewrite working).
- [ ] Register/login, post a job, and apply for a job end-to-end.
