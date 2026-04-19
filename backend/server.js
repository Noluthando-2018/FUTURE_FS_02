require("dotenv").config();
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = process.env.JWT_SECRET || "mysecretkey123";

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "crm_db"
});

db.connect(err => {
  if (err) console.log(err);
  else console.log("Connected to DB");
});

// ➕ Add lead
app.post("/leads", (req, res) => {
  const { name, email, message, source } = req.body;
  db.query(
    "INSERT INTO leads (name, email, message, source) VALUES (?, ?, ?, ?)",
    [name, email, message, source || "website"],
    (err) => {
      if (err) return res.send(err);
      res.send("Lead added");
    }
  );
});

// 📥 Get all leads
app.get("/leads", (req, res) => {
  db.query("SELECT * FROM leads ORDER BY created_at DESC", (err, result) => {
    if (err) return res.send(err);
    res.json(result);
  });
});

// 🔄 Update status
app.put("/leads/:id", (req, res) => {
  const { status } = req.body;
  const { id } = req.params;
  db.query(
    "UPDATE leads SET status=? WHERE id=?",
    [status, id],
    (err) => {
      if (err) return res.send(err);
      res.send("Updated");
    }
  );
});

// 📝 Save notes
app.put("/leads/:id/notes", (req, res) => {
  const { notes } = req.body;
  const { id } = req.params;
  db.query(
    "UPDATE leads SET notes=? WHERE id=?",
    [notes, id],
    (err) => {
      if (err) return res.send(err);
      res.send("Notes saved");
    }
  );
});

// 📅 Save follow-up date
app.put("/leads/:id/followup", (req, res) => {
  const { followup_date } = req.body;
  const { id } = req.params;
  db.query(
    "UPDATE leads SET followup_date=? WHERE id=?",
    [followup_date || null, id],
    (err) => {
      if (err) return res.send(err);
      res.send("Follow-up saved");
    }
  );
});

// 🗑 Delete lead
app.delete("/leads/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM leads WHERE id=?", [id], (err) => {
    if (err) return res.send(err);
    res.send("Deleted");
  });
});

// 📝 Register
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, hashed],
    (err) => {
      if (err) return res.send(err);
      res.send("User created");
    }
  );
});

// 🔐 Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {
      if (err || results.length === 0)
        return res.status(401).json({ message: "User not found" });
      const match = await bcrypt.compare(password, results[0].password);
      if (!match)
        return res.status(401).json({ message: "Wrong password" });
      const token = jwt.sign({ username }, SECRET, { expiresIn: "1d" });
      res.json({ token });
    }
  );
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});