# Task 4 — Development Environment Verification

- **Status:** **`COMPLETE`**
- **Production DB writes:** `0`
- **Secrets exposed:** `0`

## Verified Configuration & Files
1. **Backend manifest:** `backend/package.json` (`type: "module"`, Fastify `^5.2.1`, Prisma `^6.4.1`, Axios `^1.21.0`, Cheerio `^1.2.0`, `xlsx` `^0.18.5`, `dotenv` `^16.4.7`).
2. **Backend env template:** `backend/.env.example` (lists `DATABASE_URL`, `ISOLATED_DATABASE_URL`, `PORT=5001`, `HOST=127.0.0.1`, `NODE_ENV=development`, `COMPLIANCE_API_KEY`, `COMPLIANCE_OFFICER_ID`, `COMPLIANCE_OFFICER_NAME`, `COMPLIANCE_HMAC_SECRET` — no real secrets committed).
3. **Frontend manifest & proxy:** `frontend/package.json` (React `^18.3.1`, Vite `^6.0.1`, Tailwind `^3.4.16`, React Router `^6.28.0`); `frontend/vite.config.js` proxies `/api` → `http://127.0.0.1:5001`.
4. **Isolated DB connectivity (verified live in this session):** `mf_tracker_task4_isolated` on `localhost:5435` (`PostgreSQL 18`), `current_database() = mf_tracker_task4_isolated`.
5. **Frontend build (verified prior in session):** `npm.cmd --prefix frontend run build` → `exit 0`, `1,593` modules transformed.

## Standard Commands
- Backend start (isolated): set `APP_DATABASE_URL` to `ISOLATED_DATABASE_URL`, run `npm start` in `backend/`.
- Frontend dev: `npm run dev` in `frontend/` (`http://127.0.0.1:5173`).
- Frontend build: `npm run build` in `frontend/`.

## Defects Found
- **None** in development environment setup. (Optional REQ-20 variables `COMPLIANCE_OFFICER_ID`, `COMPLIANCE_OFFICER_NAME`, `COMPLIANCE_HMAC_SECRET` are documented as required only for `/api/admin/metadata/*`.)
