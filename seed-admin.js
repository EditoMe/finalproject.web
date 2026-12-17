require("dotenv").config();
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");

// Create/update a local admin account from the terminal:
//   node seed-admin.js <username> <password>
// Defaults (local demo only): admin / admin123 — CHANGE THIS PASSWORD.
const username = process.argv[2] || "admin";
const password = process.argv[3] || "admin123";

if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3307,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "supplytrack_db",
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2" } : undefined,
});

db.query(
  "INSERT INTO admins (username, password) VALUES (?, ?) " +
    "ON DUPLICATE KEY UPDATE password = VALUES(password)",
  [username, bcrypt.hashSync(password, 10)],
  (error) => {
    if (error) {
      console.error("Failed to create admin:", error.message);
      process.exit(1);
    }
    console.log(`Admin account "${username}" is ready.`);
    db.end();
  }
);
