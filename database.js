
const mysql = require("mysql2");

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3307,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "supplytrack_db",
  ssl: process.env.DB_SSL === "true"
    ? { minVersion: "TLSv1.2" }
    : undefined
});

db.connect((error) => {
  if (error) {
    console.error("Database connection failed:", error.message);
    return;
  }

  console.log("Connected to SupplyTrack MySQL database!");
});

module.exports = db;
