# Shramik Saathi – Postman API Test Suite Guide

This folder contains the complete Postman Collection ([Shramik_Saathi.postman_collection.json](./Shramik_Saathi.postman_collection.json)) covering all 28 positive and negative test cases across Authentication, JWT Middleware, Role-Based Access Control (RBAC), User Profile CRUD, Job CRUD, Job Applications, and Centralized Error Handling.

---

## 1. Prerequisites

1. Ensure `backend/.env` is configured with your MongoDB Atlas `MONGO_URI` and `JWT_SECRET`.
2. Start the Express backend server from the project root:
   ```powershell
   npm --prefix backend run dev
   ```
3. Confirm the terminal logs:
   ```text
   MongoDB Connected: Host=... | Database=shramik_saathi
   Shramik Saathi server running on port 5000
   ```

---

## 2. How to Import & Run in Postman

1. Open **Postman** → Click **Import** → Select `postman/Shramik_Saathi.postman_collection.json`.
2. (Optional) To test a genuine **Expired JWT (`TokenExpiredError`)** signed with your own `JWT_SECRET`, run this one-liner inside `backend/` and paste the output into the collection variable `expiredToken`:
   ```powershell
   node -e "require('dotenv').config(); console.log(require('jsonwebtoken').sign({id:'650000000000000000000001',role:'labour'}, process.env.JWT_SECRET, {expiresIn: -10}))"
   ```
3. Click the three dots (`...`) on **Shramik Saathi - Complete Backend API Tests** → **Run collection**.
4. Keep the requests in their numbered order (`01` through `28`).
   - Requests `02`–`08` automatically save `labourId`, `labourToken`, `employer1Token`, and `employer2Token` into Collection Variables.
   - Request `17` saves `jobId`, and Request `22` saves `applicationId`.
5. Click **Run Shramik Saathi - Complete Backend API Tests** and verify all tests pass green.

> **Re-running the Collection:** Because `phoneNumber` is unique in MongoDB (`02`, `04`, `05` register `9811111111`, `9822222222`, `9833333333`), if you run the entire collection a second time, either update `labourPhone`, `employer1Phone`, and `employer2Phone` in Collection Variables or delete those test users in MongoDB Atlas (or via `DELETE /api/users/profile`).

---

## 3. Test Coverage Checklist

| # | Test Case | Expected Status |
| --- | --- | --- |
| 01 | Server Health & MongoDB Atlas `shramik_saathi` check | `200 OK` |
| 02 | Register Labourer | `201 Created` |
| 03 | Duplicate phone registration | `409 Conflict` |
| 04–05 | Register Employer 1 & Employer 2 | `201 Created` |
| 06–08 | Login Labourer, Employer 1, Employer 2 (JWT issued) | `200 OK` |
| 09 | Login with incorrect password | `401 Unauthorized` |
| 10–12 | Missing JWT, Invalid JWT, Expired JWT | `401 Unauthorized` |
| 13–15 | Profile retrieval, profile update, public user profile | `200 OK` |
| 16 | Labourer attempting to post a job | `403 Forbidden` |
| 17–20 | Employer 1 create job, search/filter jobs, my-jobs, update job | `201` / `200` |
| 21 | Employer 2 attempting to update Employer 1's job | `403 Forbidden` |
| 22 | Labourer applying for open job | `201 Created` |
| 23 | Duplicate job application by same labourer | `409 Conflict` |
| 24–26 | Labourer my-applications, Employer 1 received, Accept application | `200 OK` |
| 27 | Employer 1 deleting own job | `200 OK` |
| 28 | Undefined API route | `404 Not Found` |
