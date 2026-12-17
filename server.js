const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("codearena.db");
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

db.exec(`
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL
);
`);

app.get("/api/events", (req, res) => {
  res.json(db.prepare("SELECT * FROM events ORDER BY id DESC").all());
});

app.post("/api/events", (req, res) => {
  const { name, description, start_date, end_date } = req.body;

  if (!name || !start_date || !end_date) {
    return res.status(400).json({ error: "Попълнете задължителните полета." });
  }

  const result = db.prepare(`
    INSERT INTO events (name, description, start_date, end_date)
    VALUES (?, ?, ?, ?)
  `).run(name, description || "", start_date, end_date);

  res.status(201).json({
    id: result.lastInsertRowid,
    name,
    description,
    start_date,
    end_date
  });
});

app.delete("/api/events/:id", (req, res) => {
  db.prepare("DELETE FROM events WHERE id = ?").run(req.params.id);
  res.json({ message: "Събитието е изтрито." });
});

app.listen(PORT, () => {
  console.log(`CodeArena работи на http://localhost:${PORT}`);
});
