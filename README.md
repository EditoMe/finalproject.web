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

Prerequisite: a running local MySQL/MariaDB server (e.g. WAMP on port 3307).

```bash
git clone https://github.com/EditoMe/finalproject.web.git
cd finalproject.web
npm install
cp .env.example .env   # then fill in the values (Windows PowerShell: cp also works, or use Copy-Item)
npm run seed           # creates the database + tables, admin account, and sample supplies
npm run dev            # starts the server with auto-restart (or: npm start)
```

Then visit `http://localhost:3000` and log in with the seeded admin (default `admin` / `admin123` — set `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env` before seeding to change it, and change the default password after first login).

## GitHub Repository

https://github.com/EditoMe/finalproject.web

## Project Status

Completed and deployed using Render and TiDB Cloud.