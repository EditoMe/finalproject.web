# SupplyTrack — AI Change Log

Record of prompts that resulted in changes to this project, what was changed for each, and the errors encountered.
Question/explanation-only prompts (e.g. Expo Go suitability, login diagnosis, feature suggestions, clone/database audit, requirements checklist, `.env` explanation, functionality check) are intentionally omitted.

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
- **Output:** A prioritized suggestion list (borrow/return log, better supply fields, filter/sort/export, edit-modal UX, setup files) plus small bugs found (status badges never applied, empty-row `colSpan` 4 vs 5 columns, `express.static(__dirname)` exposing `server.js`/`database.js`) — implemented in §3 below.

## 2. Partner Setup & Local Running Guide — setup the local project

- **Action:** Followed the pasted partner guide, adapted to this PC (no WAMP installed):
  - Created a separate local MySQL instance on **port 3307** (same values as the guide's WAMP setup) at `C:\Users\Edito\finalProd\mysql-local-3307\data`, initialized with a blank-password root. The existing MySQL80 on 3306 was left untouched.
  - Created database `supplytrack_db` with `supplies` and `admins` tables from the guide's SQL.
  - Created `.env` from the guide's values with a generated random `SESSION_SECRET`.
  - Created the local admin with a **bcrypt-hashed** password (`admin` / `admin123`, local demo account).
  - Restarted the server.
- **Verified:** server log `Connected to SupplyTrack MySQL database!`; login `200 {"message":"Login successful!"}`; supplies API `200 []` (local DB is separate from TiDB, so it starts empty). Login page re-opened in the browser.

## 3. "could yo ad the following suggestions and also i want to add a feature where you can create an admin account in the login page itself"

All suggestions implemented:

- **Borrow/return log:** new `movements` table (FK to `supplies`); `POST /api/supplies/:id/borrow|return` adjust stock and log the movement in one DB transaction; over-borrow and return-more-than-borrowed are rejected (`400`); `GET /api/movements`; Borrow/Return modal + history table in the UI.
- **Better supply info:** new columns `unit`, `reorder_level`, `supplier`, `date_acquired`; duplicate name+category rejected (`409`, case-insensitive) + DB unique index; validation in `validateSupply()`.
- **Filter/sort/export:** search by name **or** category, category filter dropdown (plus datalist on the form), sorting (name/qty/newest), Export CSV, Print Report.
- **UX:** edit modal replaces `prompt()`; toasts replace `alert()`; status badges now get their CSS classes (In Stock/Low Stock/Out of Stock); empty-row `colSpan` fixed; dashboard gained Out-of-Stock and Categories cards. MVC structure preserved (`js/model.js`, `js/controller.js`, `js/views/InventoryView.js` rewritten).
- **Create admin on the login page:** "Create an Admin Account" toggle on `login.html`, `POST /api/register` (bcrypt hash, unique username, password ≥ 8 chars, confirm-password check in `js/login.js`); can be disabled with `ALLOW_ADMIN_REGISTRATION=false`.
- **Production/setup:** MySQL connection **pool** in `database.js`; static serving of `/server.js`, `/database.js`, `/.env` blocked (`404`); added `schema.sql`, `migration.sql`, `.env.example`, `seed-admin.js`; README feature list updated. Local DB migrated in place.
- **Verified:** 18/18 API tests passed (register 201/409/400, login with new account, add/edit with new fields, duplicate 409, borrow 4 → qty 6, over-borrow/over-return 400, return → qty 7, movements history, blocked static files). Test account/data cleaned up afterward.
- **Error — startup crash:** `TypeError: argument handler must be a function (server.js:274)` — `handleMovement` was declared `async`, so Express received a Promise instead of the handler. Fixed by removing `async` from the factory function; server then started cleanly.
- **Error — tooling:** a PowerShell command using `&&` failed (`&&` is not supported in Windows PowerShell 5.1); re-ran as separate statements. One ad-hoc test run also failed with `ConvertFrom-Json` errors because the server was down during the crash above — superseded by the fixed run (18/18).

## 4. "can you improve the color pallets because it so dry"

- **Action:** Reworked the palette in `css/style.css`:
  - New variables: deep indigo `#16233f`, royal blue `#2f6fed`, teal `#0ea5a4`, amber `#f59e0b`, violet `#8b5cf6`, rose danger `#e11d48`, warning amber.
  - Header, login background, and primary buttons now use indigo→blue→teal gradients; brand tile is amber→orange.
  - Dashboard cards each get a colored top border + tinted icon chip (blue/teal/amber/rose/violet).
  - Status colors separated: Low Stock = amber, Out of Stock = rose, In Stock = green; Edit/Borrow/Return/Delete buttons individually tinted; table header/hover tints; page-top gradient background.
- **Verified:** no old hex values remain in the stylesheet; server serving the new CSS (`200`).

## 5. "can you change the logo to box to package icon"

- **Action:** Replaced the "S" lettermark with an inline-SVG **package/box icon** (Feather "package" path, no external library) in the dashboard header (`index.html:14`) and login page (`login.html:14`), sized via `.brand-icon svg` / `.login-brand-icon svg` in `css/style.css`, keeping the amber gradient tile.
- **Verified:** both pages serve the SVG; icon rules present in CSS.

## 6. "can you push all the current changes to the original"

- **Action:** Fetched (no divergence), staged all changes, verified `.env` was **not** staged and scanned the staged diff for secrets (clean), committed 14 files as `e6280a1`, pushed to `origin master` and verified local = remote `e6280a1`.
- **Warning given:** Render auto-deploys on push — run `migration.sql` on the live TiDB database so live write operations work.
- **Note:** PowerShell reported the push stream as a `NativeCommandError` (progress output on stderr), but the push itself succeeded — confirmed by `git fetch` showing remote at `e6280a1`.

## 7. Command sequence posted — `git clone … / npm install / cp .env.example .env / npm run seed / npm run dev`

- **Problem:** `seed` and `dev` scripts did not exist (only `start`); `seed-admin.js` also assumed the database/tables already existed.
- **Action:**
  - `package.json`: added `"dev": "node --watch server.js"` and `"seed": "node seed-admin.js"`; fixed `main` to `server.js`.
  - `seed-admin.js` rewritten to bootstrap everything: creates the database if missing, creates tables, adds missing columns to older databases, creates/updates the admin (`ADMIN_USERNAME`/`ADMIN_PASSWORD` env or CLI args, default `admin`/`admin123`), and inserts 3 sample supplies only when the table is empty.
  - `.env.example`: documented the optional seed admin variables. `README.md`: local-run steps replaced with this exact command flow.
- **Committed/pushed** as `401df20`.
- **Verified end-to-end from a fresh GitHub clone:** `npm install` → `cp .env.example .env` (PowerShell `cp` works) → filled values with a new DB name → `npm run seed` (`Admin account "admin" is ready. Added 3 sample supplies.`) → `npm run dev` on port 3001 → login `200` and the 3 seeded supplies returned by the API. Test clone/database cleaned up.
- **Minor error:** PowerShell re-writing `.env` mangled an em-dash in a comment line (display artifact only; values unaffected).

## 8. "can you add an AI log where the prompt about my changes is listed and what it does including the errors"

- **Action:** Created this file (`AI_LOG.md`) documenting the change-producing prompts, the change made for each, and the errors encountered; committed and pushed to `master`.

## 9. "dont include the prompts for just question prompts"

- **Action:** Trimmed this log to change-producing prompts only — removed the question/explanation-only entries (Expo Go suitability, login diagnosis, feature-suggestion list, clone/database audit, requirements checklist, `.env` explanation, functionality check, and the no-op re-push check) and renumbered the remaining sections.

---

## Error summary (all encountered & resolved unless noted)

| # | Error | Cause | Fix / status |
|---|---|---|---|
| 1 | `Access denied for user 'root'@'localhost' (using password: NO)`; login hangs/times out | No `.env`; MySQL80 on 3306 vs app default 3307; unknown root password; single dead connection queued queries | Created dedicated local MySQL instance on 3307 + `.env` (§2); later switched `database.js` to a connection pool (§3) |
| 2 | `TypeError: argument handler must be a function (server.js:274)` | `async` factory made Express receive a Promise as route handler | Removed `async` from `handleMovement` (§3) |
| 3 | PowerShell `&&` parse error | `&&` unsupported in Windows PowerShell 5.1 | Re-ran as separate statements (§3) |
| 4 | Browser screenshot failed ("needs a visible tab") | Screenshot requires a visible browser window | Used focused tabs/API checks instead (§3) |
| 5 | Live Render site still on old deploy at last check | New commits not yet deployed / auto-deploy pending | **Open:** check Render dashboard; run `migration.sql` on TiDB after deploy (§6) |
