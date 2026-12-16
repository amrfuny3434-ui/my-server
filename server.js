import express from "express";
import cors from "cors";
import { DatabaseSync } from "node:sqlite";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = new DatabaseSync("tasks.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL
  )
`);

app.get("/", (req, res) => {
  res.send("السيرفر شغّال");
});

app.get("/api/tasks", (req, res) => {
  const tasks = db.prepare("SELECT id, text FROM tasks ORDER BY id").all();
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const text = (req.body?.text || "").trim();

  if (text === "") {
    return res.status(400).json({ error: "المهمة فاضية" });
  }

  const result = db.prepare("INSERT INTO tasks (text) VALUES (?)").run(text);
  res.status(201).json({ id: Number(result.lastInsertRowid), text });
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});