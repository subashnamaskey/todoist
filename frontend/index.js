const API_URL = "http://localhost:3000/tasks";

// --- DOM Elements ---
const taskContainer = document.querySelector("#task_list .content");
const addTaskCard = document.querySelector(".card.add");

// --- Fetch and render tasks ---
async function fetchTasks() {
  try {
    const res = await fetch(API_URL);
    const tasks = await res.json();
    renderTasks(tasks);
  } catch (err) {
    console.error("Error fetching tasks:", err);
  }
}

function renderTasks(tasks) {
  taskContainer.innerHTML = "";

  // Add "Add New Task" card first
  taskContainer.appendChild(addTaskCard);

  tasks.forEach((task) => {
    const card = document.createElement("div");
    card.className = "card";

    // Task title + checkbox
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed || false; // if you have completed field
    checkbox.addEventListener("change", () => {
      // If you want to track task completion, implement API
    });

    const p = document.createElement("p");
    p.textContent = task.title;

    label.appendChild(checkbox);
    label.appendChild(p);

    // Icons
    const icons = document.createElement("div");
    icons.className = "icons";

    const editSpan = document.createElement("span");
    editSpan.textContent = "✏️";
    editSpan.addEventListener("click", () => editTask(task));

    const deleteSpan = document.createElement("span");
    deleteSpan.textContent = "🗑️";
    deleteSpan.addEventListener("click", () => deleteTask(task._id));

    icons.appendChild(editSpan);
    icons.appendChild(deleteSpan);

    card.appendChild(label);
    card.appendChild(icons);

    taskContainer.appendChild(card);
  });
}

// --- Add new task ---
addTaskCard.addEventListener("click", async () => {
  const title = prompt("Enter task title:");
  if (!title) return;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    await res.json();
    fetchTasks();
  } catch (err) {
    console.error("Error adding task:", err);
  }
});

// --- Delete task ---
async function deleteTask(taskId) {
  try {
    await fetch(`${API_URL}/${taskId}`, { method: "DELETE" });
    fetchTasks();
  } catch (err) {
    console.error("Error deleting task:", err);
  }
}

// --- Edit task (basic example) ---
function editTask(task) {
  const newTitle = prompt("Edit task title:", task.title);
  if (!newTitle) return;

  fetch(`${API_URL}/${task._id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: newTitle }),
  })
    .then((res) => res.json())
    .then(() => fetchTasks())
    .catch((err) => console.error("Error editing task:", err));
}

// --- Subtasks ---
async function addSubtask(taskId) {
  const title = prompt("Enter subtask title:");
  if (!title) return;

  try {
    await fetch(`${API_URL}/${taskId}/subtasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    fetchTasks();
  } catch (err) {
    console.error("Error adding subtask:", err);
  }
}

async function toggleSubtask(taskId, subId, completed) {
  try {
    await fetch(`${API_URL}/${taskId}/subtasks/${subId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    fetchTasks();
  } catch (err) {
    console.error("Error toggling subtask:", err);
  }
}

// --- Initialize ---
fetchTasks();
