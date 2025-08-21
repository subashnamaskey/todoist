const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// --- Connect to MongoDB ---
mongoose.connect("mongodb://127.0.0.1:27017/todoistDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// --- Schema + Models ---
const SubtaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  due_date: String,
  tags: [String],
  subtasks: [SubtaskSchema],
});

const Task = mongoose.model("Task", TaskSchema);

// --- Routes ---
// Get all tasks
app.get("/tasks", async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

// Add new task
app.post("/tasks", async (req, res) => {
  const { title, description, due_date, tags } = req.body;
  const newTask = new Task({ title, description, due_date, tags });
  await newTask.save();
  res.json(newTask);
});

// Add subtask to a task
app.post("/tasks/:id/subtasks", async (req, res) => {
  const { title } = req.body;
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  task.subtasks.push({ title });
  await task.save();
  res.json(task);
});

// Toggle subtask completion
app.put("/tasks/:taskId/subtasks/:subId", async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ error: "Task not found" });

  const subtask = task.subtasks.id(req.params.subId);
  if (!subtask) return res.status(404).json({ error: "Subtask not found" });

  subtask.completed = req.body.completed;
  await task.save();
  res.json(task);
});

// Delete a task
app.delete("/tasks/:id", async (req, res) => {
  const deleted = await Task.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Task not found" });
  res.json({ message: "Task deleted", task: deleted });
});

// --- Start Server ---
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
