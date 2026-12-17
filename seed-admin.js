require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

// `npm run seed` — one-command setup for a fresh clone:
//   1. Creates the database (if it does not exist yet)
//   2. Creates the tables, and adds any missing columns to older tables
//   3. Creates/updates the admin account
//   4. Adds sample supplies if the supplies table is empty
//
// Usage:
//   npm run seed
//   node seed-admin.js <username> <password>
// Or set ADMIN_USERNAME / ADMIN_PASSWORD in .env.
// Defaults (local demo only): admin / admin123 — CHANGE THIS PASSWORD.

const username = process.argv[2] || process.env.ADMIN_USERNAME || "admin";
const password = process.argv[3] || process.env.ADMIN_PASSWORD || "admin123";
const databaseName = process.env.DB_NAME || "supplytrack_db";

if (!/^[A-Za-z0-9_]+$/.test(databaseName)) {
  console.error(`Invalid DB_NAME "${databaseName}". Use letters, numbers, and underscores only.`);
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const connectionConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3307,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2" } : undefined,
  multipleStatements: true,
};

const SAMPLE_SUPPLIES = [
  ["Ballpen", "Writing", "box", 50, 10, "Sample Supplier", "2026-01-15"],
  ["Notebook", "Paper", "pcs", 30, 5, "Sample Supplier", "2026-01-15"],
  ["Bond Paper A4", "Paper", "ream", 20, 5, "Sample Supplier", "2026-01-15"],
];

(async () => {
  // Connect WITHOUT a database first so we can create it if needed.
  const db = await mysql.createConnection(connectionConfig);
  try {
    await db.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
    await db.query(`USE \`${databaseName}\``);

    await db.query(`
      CREATE TABLE IF NOT EXISTS supplies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        category VARCHAR(100) NOT NULL,
        unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
        quantity INT NOT NULL DEFAULT 0,
        reorder_level INT NOT NULL DEFAULT 5,
        supplier VARCHAR(100) DEFAULT '',
        date_acquired DATE NULL,
        UNIQUE KEY uniq_supply_name_category (name, category)
      );
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL
      );
      CREATE TABLE IF NOT EXISTS movements (
        id INT AUTO_INCREMENT PRIMARY KEY,
        supply_id INT NOT NULL,
        type ENUM('borrow', 'return') NOT NULL,
        quantity INT NOT NULL,
        borrower VARCHAR(100) NOT NULL DEFAULT '',
        purpose VARCHAR(255) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (supply_id) REFERENCES supplies(id) ON DELETE CASCADE
      );
    `);

    // Add missing columns when seeding over an older database.
    const [columns] = await db.query(
      "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'supplies'",
      [databaseName]
    );
    const existing = new Set(columns.map((column) => column.COLUMN_NAME));
    const missingColumns = [
      ["unit", "ALTER TABLE supplies ADD COLUMN unit VARCHAR(20) NOT NULL DEFAULT 'pcs'"],
      ["reorder_level", "ALTER TABLE supplies ADD COLUMN reorder_level INT NOT NULL DEFAULT 5"],
      ["supplier", "ALTER TABLE supplies ADD COLUMN supplier VARCHAR(100) DEFAULT ''"],
      ["date_acquired", "ALTER TABLE supplies ADD COLUMN date_acquired DATE NULL"],
    ];
    for (const [name, sql] of missingColumns) {
      if (!existing.has(name)) await db.query(sql);
    }

    await db.query(
      "INSERT INTO admins (username, password) VALUES (?, ?) " +
        "ON DUPLICATE KEY UPDATE password = VALUES(password)",
      [username, bcrypt.hashSync(password, 10)]
    );
    console.log(`Admin account "${username}" is ready.`);

    const [count] = await db.query("SELECT COUNT(*) AS total FROM supplies");
    if (count[0].total === 0) {
      await db.query(
        "INSERT IGNORE INTO supplies (name, category, unit, quantity, reorder_level, supplier, date_acquired) VALUES ?",
        [SAMPLE_SUPPLIES]
      );
      console.log(`Added ${SAMPLE_SUPPLIES.length} sample supplies.`);
    }
  } finally {
    await db.end();
  }
})().catch((error) => {
  console.error("Seed failed:", error.message);
  console.error("Check that MySQL is running and the DB_* values in .env are correct.");
  process.exit(1);
});
