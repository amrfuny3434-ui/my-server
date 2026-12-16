import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
const PORT = 3000;
const FILE = "tasks.json";

app.use(cors());
app.use(express.json());

function loadTasks() {
  try {
    const raw = fs.readFileSync(FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function saveTasks(list) {
  fs.writeFileSync(FILE, JSON.stringify(list, null, 2));
}

let tasks = loadTasks();
let nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;

app.get("/", (req, res) => {
  res.send("السيرفر شغّال");
});

app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const text = (req.body.text || "").trim();

  if (text === "") {
    return res.status(400).json({ error: "المهمة فاضية" });
  }

  const task = { id: nextId, text };
  nextId = nextId + 1;
  tasks.push(task);
  saveTasks(tasks);
  res.status(201).json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks(tasks);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});