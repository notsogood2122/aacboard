const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Serve public folder (HTML, CSS, JS, IMAGES, AUDIO)
app.use(express.static(path.join(__dirname, "public")));

// ✅ PostgreSQL connection
const pool = new Pool({
  user: "postgres",      // your postgres username
  host: "localhost",
  database: "aacdb",     // your database name
  password: "admin",     // your postgres password
  port: 5432,
});

// ✅ API: Get all buttons (AAC cards)
app.get("/api/buttons", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM buttons ORDER BY category");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Error fetching buttons" });
  }
});

// ✅ API: Get voices
app.get("/api/voices", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM voices");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Error fetching voices" });
  }
});

// ✅ Serve index.html when accessing root URL
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ Start server
app.listen(3000, () => {
  console.log("✅ Server running on: http://localhost:3000");
});
