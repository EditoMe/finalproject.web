# SupplyTrack – School Supplies Inventory System

## Project Information

**Project Name:** SupplyTrack – School Supplies Inventory System

**Project Type:** Inventory Management System

**Project Description:**

SupplyTrack is a web-based inventory management system developed to help organize and monitor school supplies. It provides administrators with a convenient way to manage supply records and keep track of available quantities.

**Purpose:**

The system aims to make inventory management easier, more organized, and more efficient by reducing manual record-keeping.

**Target User:** Administrator

## Live Website

https://finalproject-web-21ax.onrender.com

## Features
- Admin Login and Admin Account Registration (from the login page; disable with `ALLOW_ADMIN_REGISTRATION=false` after setup)
- Inventory Dashboard (total supplies, total quantity, low/out-of-stock, categories)
- Add, Edit (modal form), and Delete Supplies with unit, supplier, date acquired, and per-item reorder level
- Search by name/category, category filter, and sorting
- Borrow / Return supplies with a full movement history
- Export inventory to CSV and print a report

## Technologies Used
- HTML, CSS, JavaScript
- Node.js and Express.js
- MySQL / TiDB Cloud
- Git and GitHub
- Render

## Database

**Database Name:** `supplytrack_db`

- `admins` – Stores administrator accounts.
- `supplies` – Stores supply names, categories, and quantities.

## How to Run Locally

Prerequisite: Node.js (18+) and a running local MySQL/MariaDB server (e.g. WAMP on port 3307).

Quick version:

```bash
git clone https://github.com/EditoMe/finalproject.web.git
cd finalproject.web
npm install
cp .env.example .env   # then fill in the values (Windows cmd: copy .env.example .env)
npm run seed           # creates the database + tables, admin account, and sample supplies
npm run dev            # starts the server with auto-restart (or: npm start)
```

Then visit `http://localhost:3000` and log in with the seeded admin (default `admin` / `admin123` — set `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env` before seeding to change it, and change the default password after first login).

### Step-by-step: opening VS Code to running the code

1. **Open the project folder in VS Code**
   - Open VS Code → **File → Open Folder…**
   - Select the `finalproject.web` folder (the one containing `server.js` and `package.json` — not its parent folder)
   - If asked to trust the authors, click **Yes, I trust the authors**

2. **Open the terminal and confirm the folder**
   - Press `Ctrl+`` ` to open the integrated terminal
   - The prompt should end in `...\finalproject.web>` — run `dir` (cmd) / `ls` (PowerShell) and confirm `server.js` and `package.json` are listed

3. **First-time setup only** (skip if `.env` and `node_modules` already exist)
   ```bash
   npm install
   cp .env.example .env        # Windows cmd: copy .env.example .env
   ```
   Edit `.env` so the DB values match your MySQL setup (host/port/user/password, `DB_SSL=false` locally), then run `npm run seed` once — it creates the database, tables, admin account, and sample supplies. Don't re-run `seed` casually: it resets the admin password to the seed value.

4. **Start the database (second terminal)**
   - Start WAMP/MySQL, **or** split the terminal (**Split Terminal** icon / `Ctrl+Shift+5`) and run your local MySQL server there. Example (local MySQL 8.0 instance on port 3307):
     ```bat
     "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --datadir="C:\Users\Edito\finalProd\mysql-local-3307\data" --port=3307 --bind-address=127.0.0.1 --mysqlx=OFF --console
     ```
     PowerShell syntax is the same command prefixed with `&`. In cmd.exe do **not** use `&` — it will error with `& was unexpected at this time`.
   - Wait for `ready for connections … port: 3307`, and leave that terminal running.

5. **Run the app (main terminal)**
   ```bash
   npm run dev
   ```
   (`npm run dev` auto-restarts on code changes; `npm start` also works.) Expected output:
   ```
   SupplyTrack server is running at http://localhost:3000
   Connected to SupplyTrack MySQL database!
   ```

6. **Open and log in**
   - Ctrl+Click the `http://localhost:3000` link in the terminal (or open it in your browser)
   - Log in with `admin` / `admin123` (or the account you seeded/registered)

7. **When done**
   - Press `Ctrl+C` in the app terminal to stop the server, and `Ctrl+C` in the database terminal to stop MySQL. Next time, repeat steps 1–6.

#### Troubleshooting

| Symptom | Cause & fix |
|---|---|
| `& was unexpected at this time` | You're in cmd.exe using PowerShell syntax — remove the `&`, or switch the terminal profile to PowerShell (dropdown next to `+` → Select Default Profile → PowerShell) |
| `Database connection failed` | Database terminal isn't running, or `.env` port/user/password don't match your MySQL setup |
| `EADDRINUSE …:3000` | Another instance is already running — stop it with `Ctrl+C` in its terminal first |
| `npm is not recognized` | Install Node.js LTS and restart VS Code |
| Blank page at localhost:3000 | The `npm run dev` terminal isn't running |

## GitHub Repository

https://github.com/EditoMe/finalproject.web

## Project Status

Completed and deployed using Render and TiDB Cloud.