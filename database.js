
const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  port: 3307,
  user: "root",
  password: "",
  database: "supplytrack_db"
});

db.connect((error) => {
  if (error) {
  console.error("Database connection failed:", error);
    return;
  }

  console.log("Connected to SupplyTrack MySQL database!");
});

module.exports = db;
