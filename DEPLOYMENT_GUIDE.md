# Shramik Saathi – Production Deployment Guide (Vercel + Render + MongoDB Atlas)

This guide uses your exact project structure (`shramik-saathi/backend` and `shramik-saathi/frontend`) to deploy **Shramik Saathi** publicly without altering existing application features or overwriting your `shramik_saathi` MongoDB database.

---

## 1. Repository & Pre-Deploy Verification

Confirm the following files are present and `.env` secrets are excluded before pushing to GitHub:

- Root `.gitignore` excludes `.env`, `node_modules/`, and `frontend/dist/`.
- `backend/.gitignore` excludes `.env`, `.env.local`, and `node_modules/`.
- `frontend/.gitignore` excludes `.env`, `dist/`, and `node_modules/`.
- `frontend/vercel.json` and `frontend/public/_redirects` handle React Router client-side refresh rewrites.

If you have not initialized Git yet, run these commands in `shramik-saathi/`:

```powershell
git init
git status
```

Verify that `backend/.env` and `frontend/.env` **do not appear** in `git status` before committing and pushing to GitHub.

---

## 2. MongoDB Atlas Configuration (Preserve Existing Data)

Your existing database (`shramik_saathi` in `cluster0.kgrddkc.mongodb.net`) will be reused as-is—do **not** drop collections or reset your database.

1. Log in to **MongoDB Atlas** → **Security → Network Access**.
2. Click **Add IP Address** → select **Allow Access from Anywhere (`0.0.0.0/0`)** → **Confirm**.
   - *Why:* Render's free/standard web services use dynamic outbound IP addresses, so restricting to your laptop IP will block Render from connecting.
3. Confirm your existing database user in **Security → Database Access** still has read/write permissions for `shramik_saathi`.

---

## 3. Backend Deployment on Render (`backend/`)

1. Log in to **Render** (`https://render.com`) → click **New +** → **Web Service**.
2. Connect your GitHub repository containing `shramik-saathi`.
3. Enter these exact **Service Settings**:
   - **Name:** `shramik-saathi-api` *(or your preferred name)*
   - **Region:** Choose the region closest to your users / MongoDB Atlas cluster
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables** in Render (under **Environment**):
   - `NODE_ENV` = `production`
   - `MONGO_URI` = `<your-mongodb-atlas-uri-from-backend-.env>`
   - `JWT_SECRET` = `<your-64-byte-jwt-secret-from-backend-.env>`
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `http://localhost:5173` *(temporarily until Vercel gives you your live frontend URL in Step 4)*
   - *(Do **not** hardcode `PORT` unless needed; Render injects `PORT` automatically and `backend/server.js` binds `process.env.PORT` on `0.0.0.0`.)*
5. Click **Create Web Service** and wait for Render logs to show:
   ```text
   MongoDB Connected: Host=... | Database=shramik_saathi
   Shramik Saathi server running on http://0.0.0.0:<PORT>
   ```
6. Open `https://<your-render-service>.onrender.com/api/health` in your browser and confirm HTTP `200` with `"database": { "status": "connected", "name": "shramik_saathi" }`.

---

## 4. Frontend Deployment on Vercel (`frontend/`)

1. Log in to **Vercel** (`https://vercel.com`) → click **Add New... → Project**.
2. Import the same GitHub repository.
3. Enter these exact **Project Settings**:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend` *(click Edit and select `frontend`)*
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
4. Expand **Environment Variables** and add **before deploying**:
   - **Key:** `VITE_API_URL`
   - **Value:** `https://<your-render-service>.onrender.com/api` *(no trailing slash; must include `/api`)*
5. Click **Deploy** and copy your live Vercel URL (e.g., `https://shramik-saathi.vercel.app`).

---

## 5. Finalize Production CORS on Render

1. Return to your **Render** service → **Environment**.
2. Update `CLIENT_URL` to your exact live Vercel URL:
   ```text
   CLIENT_URL=https://shramik-saathi.vercel.app
   ```
   *(If you also want localhost dev or a Vercel preview domain allowed simultaneously, separate them with commas: `https://shramik-saathi.vercel.app,http://localhost:5173`.)*
3. Save changes and let Render restart cleanly (`SIGTERM` graceful shutdown is handled in `backend/server.js`).

---

## 6. Post-Deployment Verification Checklist

Run these checks manually after both Render and Vercel finish deploying:

1. **Health Check:** Visit `https://<your-render-service>.onrender.com/api/health` → confirm `200 OK` and `database.status: "connected"`.
2. **React Router Refresh Handling:** Visit `https://<your-vercel-app>.vercel.app/jobs` and `https://<your-vercel-app>.vercel.app/login`, then press browser **Refresh (F5)** → confirm pages load cleanly without Vercel `404` errors (`frontend/vercel.json` rewrite active).
3. **Public Jobs & CORS:** Open `/jobs` → confirm jobs load from MongoDB Atlas with zero CORS errors in Browser DevTools Network/Console tabs.
4. **JWT Authentication & RBAC:**
   - Log in as a Labourer (`role: 'labour'`) → confirm redirect to `/labour/dashboard`, `Authorization: Bearer <token>` header attached in API requests, and applying to a job succeeds (`201`) or blocks duplicate (`409`).
   - Log in as an Employer (`role: 'employer'`) → confirm redirect to `/employer/dashboard`, posting a job succeeds (`201`), and editing/accepting/rejecting applicants works.
5. **External Profile Image URLs:** Confirm any external `profileImage` URLs (if provided) save cleanly via `PUT /api/users/profile`. *(No local disk file upload is used, so Render restarts never lose data.)*
