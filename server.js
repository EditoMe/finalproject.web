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

const ALLOWED_UNITS = ["pcs", "box", "pack", "ream", "bottle", "set", "pad", "roll", "other"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Validate + normalize a supply payload. Returns { error } or { data }.
function validateSupply(body) {
  const { name, category, quantity } = body;
  const unit = body.unit === undefined ? "pcs" : body.unit;
  const reorderLevel = body.reorder_level === undefined || body.reorder_level === "" || body.reorder_level === null
    ? 5
    : body.reorder_level;
  const supplier = typeof body.supplier === "string" ? body.supplier.trim() : "";
  const dateAcquired = body.date_acquired === undefined || body.date_acquired === "" || body.date_acquired === null
    ? null
    : body.date_acquired;

  if (
    typeof name !== "string" || !name.trim() || name.trim().length > 50 ||
    typeof category !== "string" || !category.trim() || category.trim().length > 50 ||
    !Number.isInteger(quantity) || quantity < 0 ||
    !ALLOWED_UNITS.includes(unit) ||
    !Number.isInteger(reorderLevel) || reorderLevel < 0 ||
    supplier.length > 100 ||
    (dateAcquired !== null &&
      (typeof dateAcquired !== "string" || !DATE_RE.test(dateAcquired) || Number.isNaN(Date.parse(dateAcquired))))
  ) {
    return { error: "Invalid supply information." };
  }

  return {
    data: {
      name: name.trim(),
      category: category.trim(),
      unit,
      quantity,
      reorder_level: reorderLevel,
      supplier,
      date_acquired: dateAcquired
    }
  };
}

// Find a supply with the same name+category (case-insensitive), optionally excluding one id.
function findDuplicate(name, category, excludeId, callback) {
  const sql = excludeId
    ? "SELECT id FROM supplies WHERE LOWER(name) = LOWER(?) AND LOWER(category) = LOWER(?) AND id <> ?"
    : "SELECT id FROM supplies WHERE LOWER(name) = LOWER(?) AND LOWER(category) = LOWER(?)";
  const params = excludeId ? [name, category, excludeId] : [name, category];
  db.query(sql, params, callback);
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
  const { error, data } = validateSupply(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  findDuplicate(data.name, data.category, null, (dupError, duplicates) => {
    if (dupError) {
      return res.status(500).json({ message: "Failed to add supply." });
    }
    if (duplicates.length > 0) {
      return res.status(409).json({ message: "A supply with this name and category already exists." });
    }

    const sql = "INSERT INTO supplies (name, category, unit, quantity, reorder_level, supplier, date_acquired) VALUES (?, ?, ?, ?, ?, ?, ?)";
    const params = [data.name, data.category, data.unit, data.quantity, data.reorder_level, data.supplier, data.date_acquired];

    db.query(sql, params, (insertError, result) => {
      if (insertError) {
        return res.status(500).json({ message: "Failed to add supply." });
      }

      res.status(201).json({ id: result.insertId, ...data });
    });
  });
});

// PUT: Update an existing supply
app.put("/api/supplies/:id", (req, res) => {
  const id = Number(req.params.id);
  const { error, data } = validateSupply(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  findDuplicate(data.name, data.category, id, (dupError, duplicates) => {
    if (dupError) {
      return res.status(500).json({ message: "Failed to update supply." });
    }
    if (duplicates.length > 0) {
      return res.status(409).json({ message: "Another supply already uses this name and category." });
    }

    const sql = "UPDATE supplies SET name = ?, category = ?, unit = ?, quantity = ?, reorder_level = ?, supplier = ?, date_acquired = ? WHERE id = ?";
    const params = [data.name, data.category, data.unit, data.quantity, data.reorder_level, data.supplier, data.date_acquired, id];

    db.query(sql, params, (updateError, result) => {
      if (updateError) {
        return res.status(500).json({ message: "Failed to update supply." });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Supply not found." });
      }

      res.json({ message: "Supply updated successfully.", id, ...data });
    });
  });
});

// DELETE: Remove a supply (its movement history is removed by the FK cascade)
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

// Validate a borrow/return payload. Returns { error } or { data }.
function validateMovement(body) {
  const quantity = body.quantity;
  const borrower = typeof body.borrower === "string" ? body.borrower.trim() : "";
  const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "";

  if (
    !Number.isInteger(quantity) || quantity < 1 ||
    !borrower || borrower.length > 100 ||
    purpose.length > 255
  ) {
    return { error: "Invalid movement information. Enter a borrower and a quantity of at least 1." };
  }

  return { data: { quantity, borrower, purpose } };
}

// POST borrow / return: adjust stock and record the movement in one transaction.
function handleMovement(type) {
  return async (req, res) => {
    const id = Number(req.params.id);
    const { error, data } = validateMovement(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    let connection;
    try {
      const pool = db.promise();
      connection = await pool.getConnection();
      await connection.beginTransaction();

      const [rows] = await connection.query("SELECT * FROM supplies WHERE id = ? FOR UPDATE", [id]);
      if (rows.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: "Supply not found." });
      }

      const supply = rows[0];
      let newQuantity;

      if (type === "borrow") {
        if (data.quantity > supply.quantity) {
          await connection.rollback();
          return res.status(400).json({ message: `Only ${supply.quantity} available to borrow.` });
        }
        newQuantity = supply.quantity - data.quantity;
      } else {
        // A borrower cannot return more than they currently have borrowed.
        const [sums] = await connection.query(
          "SELECT COALESCE(SUM(CASE WHEN type = 'borrow' THEN quantity ELSE -quantity END), 0) AS outstanding " +
          "FROM movements WHERE supply_id = ? AND LOWER(borrower) = LOWER(?)",
          [id, data.borrower]
        );
        if (data.quantity > Number(sums[0].outstanding)) {
          await connection.rollback();
          return res.status(400).json({ message: `${data.borrower} has only ${sums[0].outstanding} borrowed to return.` });
        }
        newQuantity = supply.quantity + data.quantity;
      }

      await connection.query("UPDATE supplies SET quantity = ? WHERE id = ?", [newQuantity, id]);
      await connection.query(
        "INSERT INTO movements (supply_id, type, quantity, borrower, purpose) VALUES (?, ?, ?, ?, ?)",
        [id, type, data.quantity, data.borrower, data.purpose]
      );
      await connection.commit();

      res.json({ message: type === "borrow" ? "Supply borrowed successfully." : "Supply returned successfully.", quantity: newQuantity });
    } catch (movementError) {
      if (connection) await connection.rollback().catch(() => {});
      return res.status(500).json({ message: "Failed to record movement." });
    } finally {
      if (connection) connection.release();
    }
  };
}

app.post("/api/supplies/:id/borrow", handleMovement("borrow"));
app.post("/api/supplies/:id/return", handleMovement("return"));

// GET: Borrow / return history (newest first)
app.get("/api/movements", requireLogin, (req, res) => {
  const sql =
    "SELECT m.id, m.supply_id, s.name AS supply_name, m.type, m.quantity, m.borrower, m.purpose, m.created_at " +
    "FROM movements m JOIN supplies s ON s.id = m.supply_id ORDER BY m.id DESC LIMIT 100";

  db.query(sql, (error, results) => {
    if (error) {
      return res.status(500).json({ message: "Failed to retrieve movements." });
    }

    res.json(results);
  });
});

// POST: Create a new admin account (from the login page)
// Disable in production once accounts exist: ALLOW_ADMIN_REGISTRATION=false
app.post("/api/register", (req, res) => {
  if (process.env.ALLOW_ADMIN_REGISTRATION === "false") {
    return res.status(403).json({ message: "Admin registration is disabled." });
  }

  const { username, password } = req.body;

  if (
    typeof username !== "string" || !/^[A-Za-z0-9_.-]{3,50}$/.test(username.trim()) ||
    typeof password !== "string" || password.length < 8
  ) {
    return res.status(400).json({
      message: "Username must be 3-50 letters, numbers, _ . or - and password at least 8 characters."
    });
  }

  db.query(
    "SELECT id FROM admins WHERE LOWER(username) = LOWER(?)",
    [username.trim()],
    async (error, results) => {
      if (error) {
        return res.status(500).json({ message: "Database error." });
      }

      if (results.length > 0) {
        return res.status(409).json({ message: "Username already exists." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO admins (username, password) VALUES (?, ?)",
        [username.trim(), hashedPassword],
        (insertError) => {
          if (insertError) {
            return res.status(500).json({ message: "Failed to create admin account." });
          }

          res.status(201).json({ message: "Admin account created. Please log in." });
        }
      );
    }
  );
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

// Never serve server/database/env files as static assets
const BLOCKED_STATIC = ["/server.js", "/database.js", "/seed-admin.js", "/package.json", "/package-lock.json"];
app.use((req, res, next) => {
  const path = req.path.toLowerCase();
  if (
    BLOCKED_STATIC.includes(path) ||
    path === "/.env" || path.startsWith("/.env.") && path !== "/.env.example" ||
    path.startsWith("/.git/")
  ) {
    return res.status(404).send("Not found");
  }
  next();
});

// Serve frontend files
app.use(express.static(__dirname, { dotfiles: "deny" }));

// Start server
app.listen(PORT, () => {
  console.log(`SupplyTrack server is running at http://localhost:${PORT}`);
});
