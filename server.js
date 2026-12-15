require("dotenv").config();
const express = require("express");
const db = require("./database");
const session = require("express-session");
const bcrypt = require("bcryptjs");

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;
app.use(express.json());
// Configure login sessions
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
 cookie: {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 60 * 60 * 1000
}
}));
// Protect inventory API routes
function requireLogin(req, res, next) {
  if (!req.session.adminId) {
    return res.status(401).json({
      message: "Please log in first."
    });
  }

  next();
}

app.use("/api/supplies", requireLogin);
// GET: Retrieve all supplies
app.get("/api/supplies", (req, res) => {
  db.query("SELECT * FROM supplies", (error, results) => {
    if (error) {
      return res.status(500).json({ message: "Failed to retrieve supplies." });
    }

    res.json(results);
  });
});

// GET: Retrieve one supply by ID
app.get("/api/supplies/:id", (req, res) => {
  const id = Number(req.params.id);

  db.query(
    "SELECT * FROM supplies WHERE id = ?",
    [id],
    (error, results) => {
      if (error) {
        return res.status(500).json({ message: "Database error." });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: "Supply not found." });
      }

      res.json(results[0]);
    }
  );
});

// POST: Add a new supply
app.post("/api/supplies", (req, res) => {
  const { name, category, quantity } = req.body;

 if (
  typeof name !== "string" || !name.trim() || name.trim().length > 50 ||
  typeof category !== "string" || !category.trim() || category.trim().length > 50 ||
  !Number.isInteger(quantity) || quantity < 0
) {
    return res.status(400).json({ message: "Invalid supply information." });
  }

  const sql = "INSERT INTO supplies (name, category, quantity) VALUES (?, ?, ?)";

  db.query(sql, [name.trim(), category.trim(), quantity], (error, result) => {
    if (error) {
      return res.status(500).json({ message: "Failed to add supply." });
    }

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      category: category.trim(),
      quantity
    });
  });
});

// PUT: Update an existing supply
app.put("/api/supplies/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, category, quantity } = req.body;

 
  if (
    typeof name !== "string" || !name.trim() || name.trim().length > 50 ||
    typeof category !== "string" || !category.trim() || category.trim().length > 50 ||
    !Number.isInteger(quantity) || quantity < 0
  ) {
    return res.status(400).json({ message: "Invalid supply information." });
  }


  const sql = "UPDATE supplies SET name = ?, category = ?, quantity = ? WHERE id = ?";

  db.query(sql, [name.trim(), category.trim(), quantity, id], (error, result) => {
    if (error) {
      return res.status(500).json({ message: "Failed to update supply." });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Supply not found." });
    }

    res.json({ message: "Supply updated successfully." });
  });
});

// DELETE: Remove a supply
app.delete("/api/supplies/:id", (req, res) => {
  const id = Number(req.params.id);

  db.query("DELETE FROM supplies WHERE id = ?", [id], (error, result) => {
    if (error) {
      return res.status(500).json({ message: "Failed to delete supply." });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Supply not found." });
    }

    res.json({ message: "Supply deleted successfully." });
  });
});

// POST: Admin login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Please enter username and password."
    });
  }

  db.query(
    "SELECT * FROM admins WHERE username = ?",
    [username],
    async (error, results) => {
      if (error) {
        return res.status(500).json({
          message: "Database error."
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          message: "Invalid username or password."
        });
      }

      const admin = results[0];

      const passwordMatch = await bcrypt.compare(
        password,
        admin.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          message: "Invalid username or password."
        });
      }

      req.session.regenerate((error) => {
  if (error) {
    return res.status(500).json({
      message: "Unable to create login session."
    });
  }

  req.session.adminId = admin.id;

  res.json({
    message: "Login successful!"
  });
});
    }
  );
});

// GET: Check login session
app.get("/api/check-session", (req, res) => {
  if (req.session.adminId) {
    return res.json({ loggedIn: true });
  }

  res.json({ loggedIn: false });
});

// POST: Admin logout
app.post("/api/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: "Logout failed."
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      message: "Logged out successfully."
    });
  });
});
// Protect the inventory webpage
app.get(["/", "/index.html"], (req, res) => {
  if (!req.session.adminId) {
    return res.redirect("/login.html");
  }

  res.sendFile(__dirname + "/index.html");
});
// Serve frontend files
app.use(express.static(__dirname));

// Start server
app.listen(PORT, () => {
  console.log(`SupplyTrack server is running at http://localhost:${PORT}`);
});
