# SupplyTrack — AI Change Log

Record of prompts that resulted in changes to this project, what was changed for each, and the errors encountered.
Question/explanation-only prompts are intentionally omitted. No new prompts will be added to this log going forward.

Project: **SupplyTrack – School Supplies Inventory System** (`finalproject.web`)
Repository: https://github.com/EditoMe/finalproject.web
Last updated: 2026-12-17

---

## 1. "first i want you to run it and then suggest what function it need to added"

- **Action:** Ran `npm install`, then started the server at `http://localhost:3000` and tested the endpoints.
- **Verified working:** `/` redirects to `login.html` (302), `/login.html` returns 200, `/api/check-session` returns `{"loggedIn":false}`, `/api/supplies` correctly returns `401` when logged out, and the live Render site is reachable.
- **Error — database connection failed:**
  `Database connection failed: Access denied for user 'root'@'localhost' (using password: NO)`
  Causes found: there was **no `.env` file**; the local MySQL80 service runs on port **3306** while the app defaulted to **3307** (`database.js:6`); and the MySQL root password was unknown (blank password denied).
- **Error — login timeout:** `POST /api/login` timed out because the single MySQL connection was dead and queries queued forever (`database.js` used `createConnection`).
- **Output:** A prioritized suggestion list (borrow/return log, better supply fields, filter/sort/export, edit-modal UX, setup files) plus small bugs found (status badges never applied, empty-row `colSpan` 4 vs 5 columns, `express.static(__dirname)` exposing `server.js`/`database.js`).

## 2. Partner Setup & Local Running Guide — setup the local project

- **Action:** Followed the pasted partner guide, adapted to this PC (no WAMP installed):
  - Created a separate local MySQL instance on **port 3307** (same values as the guide's WAMP setup) at `C:\Users\Edito\finalProd\mysql-local-3307\data`, initialized with a blank-password root. The existing MySQL80 on 3306 was left untouched.
  - Created database `supplytrack_db` with `supplies` and `admins` tables from the guide's SQL.
  - Created `.env` from the guide's values with a generated random `SESSION_SECRET`.
  - Created the local admin with a **bcrypt-hashed** password (`admin` / `admin123`, local demo account).
  - Restarted the server.
- **Verified:** server log `Connected to SupplyTrack MySQL database!`; login `200 {"message":"Login successful!"}`; supplies API `200 []` (local DB is separate from TiDB, so it starts empty). Login page re-opened in the browser.

## 3. "can you improve the color pallets because it so dry"

- **Action:** Reworked the palette in `css/style.css`:
  - New variables: deep indigo `#16233f`, royal blue `#2f6fed`, teal `#0ea5a4`, amber `#f59e0b`, violet `#8b5cf6`, rose danger `#e11d48`, warning amber.
  - Header, login background, and primary buttons now use indigo→blue→teal gradients; brand tile is amber→orange.
  - Dashboard cards each get a colored top border + tinted icon chip (blue/teal/amber/rose/violet).
  - Status colors separated: Low Stock = amber, Out of Stock = rose, In Stock = green; Edit/Borrow/Return/Delete buttons individually tinted; table header/hover tints; page-top gradient background.
- **Verified:** no old hex values remain in the stylesheet; server serving the new CSS (`200`).

## 4. "can you change the logo to box to package icon"

- **Action:** Replaced the "S" lettermark with an inline-SVG **package/box icon** (Feather "package" path, no external library) in the dashboard header (`index.html:14`) and login page (`login.html:14`), sized via `.brand-icon svg` / `.login-brand-icon svg` in `css/style.css`, keeping the amber gradient tile.
- **Verified:** both pages serve the SVG; icon rules present in CSS.

## 5. "can you push all the current changes to the original"

- **Action:** Fetched (no divergence), staged all changes, verified `.env` was **not** staged and scanned the staged diff for secrets (clean), committed 14 files as `e6280a1`, pushed to `origin master` and verified local = remote `e6280a1`.
- **Warning given:** Render auto-deploys on push — run `migration.sql` on the live TiDB database so live write operations work.
- **Note:** PowerShell reported the push stream as a `NativeCommandError` (progress output on stderr), but the push itself succeeded — confirmed by `git fetch` showing remote at `e6280a1`.

## 6. Command sequence posted — `git clone … / npm install / cp .env.example .env / npm run seed / npm run dev`

- **Problem:** `seed` and `dev` scripts did not exist (only `start`); `seed-admin.js` also assumed the database/tables already existed.
- **Action:**
  - `package.json`: added `"dev": "node --watch server.js"` and `"seed": "node seed-admin.js"`; fixed `main` to `server.js`.
  - `seed-admin.js` rewritten to bootstrap everything: creates the database if missing, creates tables, adds missing columns to older databases, creates/updates the admin (`ADMIN_USERNAME`/`ADMIN_PASSWORD` env or CLI args, default `admin`/`admin123`), and inserts 3 sample supplies only when the table is empty.
  - `.env.example`: documented the optional seed admin variables. `README.md`: local-run steps replaced with this exact command flow.
- **Committed/pushed** as `401df20`.
- **Verified end-to-end from a fresh GitHub clone:** `npm install` → `cp .env.example .env` (PowerShell `cp` works) → filled values with a new DB name → `npm run seed` (`Admin account "admin" is ready. Added 3 sample supplies.`) → `npm run dev` on port 3001 → login `200` and the 3 seeded supplies returned by the API. Test clone/database cleaned up.
- **Minor error:** PowerShell re-writing `.env` mangled an em-dash in a comment line (display artifact only; values unaffected).

## 7. "can you add an AI log where the prompt about my changes is listed and what it does including the errors"

- **Action:** Created this file (`AI_LOG.md`) documenting the change-producing prompts, the change made for each, and the errors encountered; committed and pushed to `master`.

## 8. "dont include the prompts for just question prompts"

- **Action:** Trimmed this log to change-producing prompts only — removed all question/explanation-only entries and renumbered the remaining sections.

---

## Error summary (all encountered & resolved unless noted)

| # | Error | Cause | Fix / status |
|---|---|---|---|
| 1 | `Access denied for user 'root'@'localhost' (using password: NO)`; login hangs/times out | No `.env`; MySQL80 on 3306 vs app default 3307; unknown root password; single dead connection queued queries | Created dedicated local MySQL instance on 3307 + `.env` (§2); switched `database.js` to a connection pool |
| 2 | Live Render site still on old deploy at last check | New commits not yet deployed / auto-deploy pending | **Open:** check Render dashboard; run `migration.sql` on TiDB after deploy (§5) |
