const API_BASE = "/api/tasks";

const STATUSES = [
  { key: "NOT_STARTED", label: "Not Started" },
  { key: "IN_PROGRESS", label: "In-Progress" },
  { key: "DONE", label: "Done" },
];

const boardEl = document.getElementById("board");
const taskCountEl = document.getElementById("task-count");
const modalBackdrop = document.getElementById("modal-backdrop");
const taskForm = document.getElementById("task-form");
const modalTitle = document.getElementById("modal-title");
const formError = document.getElementById("form-error");
const deleteBtn = document.getElementById("delete-task-btn");
const toastEl = document.getElementById("toast");

let boardData = {}; // { NOT_STARTED: [...], IN_PROGRESS: [...], DONE: [...] }
let draggedTaskId = null;

// ---------- Data loading ----------

async function loadBoard() {
  try {
    const res = await fetch(`${API_BASE}/board`);
    if (!res.ok) throw new Error("Failed to load tasks");
    boardData = await res.json();
    renderBoard();
  } catch (err) {
    showToast(err.message || "Could not load the board", true);
  }
}

// ---------- Rendering ----------

function renderBoard() {
  boardEl.innerHTML = "";
  let total = 0;

  STATUSES.forEach(({ key, label }) => {
    const tasks = boardData[key] || [];
    total += tasks.length;

    const column = document.createElement("section");
    column.className = "column";
    column.dataset.status = key;

    column.innerHTML = `
      <div class="column__header">
        <div class="column__title">${label}</div>
        <div class="column__count">${tasks.length}</div>
      </div>
      <div class="column__body" data-status="${key}"></div>
    `;

    const body = column.querySelector(".column__body");

    if (tasks.length === 0) {
      const empty = document.createElement("div");
      empty.className = "column__empty";
      empty.textContent = "No tasks here yet";
      body.appendChild(empty);
    } else {
      tasks.forEach((task) => body.appendChild(renderCard(task)));
    }

    attachColumnDragEvents(body);
    boardEl.appendChild(column);
  });

  taskCountEl.textContent = `${total} task${total === 1 ? "" : "s"}`;
}

function renderCard(task) {
  const card = document.createElement("article");
  card.className = "card";
  card.draggable = true;
  card.dataset.id = task.id;

  const dueInfo = formatDueDate(task.dueDate);

  card.innerHTML = `
    <div class="card__top">
      <div class="card__title">${escapeHtml(task.title)}</div>
      <span class="card__priority card__priority--${task.priority.toLowerCase()}">${task.priority}</span>
    </div>
    ${task.description ? `<div class="card__description">${escapeHtml(task.description)}</div>` : ""}
    <div class="card__footer">
      <span class="card__due ${dueInfo.overdue ? "card__due--overdue" : ""}">${dueInfo.text}</span>
    </div>
  `;

  card.addEventListener("click", () => openModal(task));

  card.addEventListener("dragstart", () => {
    draggedTaskId = task.id;
    card.classList.add("dragging");
  });
  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    draggedTaskId = null;
  });

  return card;
}

function formatDueDate(dueDate) {
  if (!dueDate) return { text: "No due date", overdue: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + "T00:00:00");
  const overdue = due < today;
  const text = due.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return { text: overdue ? `Overdue · ${text}` : `Due ${text}`, overdue };
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Drag and drop ----------

function attachColumnDragEvents(body) {
  body.addEventListener("dragover", (e) => {
    e.preventDefault();
    body.classList.add("drag-over");
  });

  body.addEventListener("dragleave", () => {
    body.classList.remove("drag-over");
  });

  body.addEventListener("drop", async (e) => {
    e.preventDefault();
    body.classList.remove("drag-over");
    if (draggedTaskId == null) return;

    const targetStatus = body.dataset.status;
    await moveTask(draggedTaskId, targetStatus);
  });
}

async function moveTask(taskId, status) {
  try {
    const res = await fetch(`${API_BASE}/${taskId}/move`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error("Could not move task");
    await loadBoard();
  } catch (err) {
    showToast(err.message, true);
  }
}

// ---------- Modal / form ----------

function openModal(task = null) {
  formError.hidden = true;
  taskForm.reset();

  if (task) {
    modalTitle.textContent = "Edit task";
    document.getElementById("task-id").value = task.id;
    document.getElementById("task-title").value = task.title;
    document.getElementById("task-description").value = task.description || "";
    document.getElementById("task-status").value = task.status;
    document.getElementById("task-priority").value = task.priority;
    document.getElementById("task-due-date").value = task.dueDate || "";
    deleteBtn.hidden = false;
  } else {
    modalTitle.textContent = "New task";
    document.getElementById("task-id").value = "";
    document.getElementById("task-status").value = "NOT_STARTED";
    document.getElementById("task-priority").value = "MEDIUM";
    deleteBtn.hidden = true;
  }

  modalBackdrop.classList.add("open");
  document.getElementById("task-title").focus();
}

function closeModal() {
  modalBackdrop.classList.remove("open");
}

document.getElementById("new-task-btn").addEventListener("click", () => openModal());
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("cancel-btn").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalBackdrop.classList.contains("open")) closeModal();
});

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.hidden = true;

  const id = document.getElementById("task-id").value;
  const payload = {
    title: document.getElementById("task-title").value.trim(),
    description: document.getElementById("task-description").value.trim(),
    status: document.getElementById("task-status").value,
    priority: document.getElementById("task-priority").value,
    dueDate: document.getElementById("task-due-date").value || null,
  };

  try {
    const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const message = Object.values(errBody)[0] || "Could not save the task";
      throw new Error(message);
    }

    closeModal();
    await loadBoard();
    showToast(id ? "Task updated" : "Task created");
  } catch (err) {
    formError.textContent = err.message;
    formError.hidden = false;
  }
});

deleteBtn.addEventListener("click", async () => {
  const id = document.getElementById("task-id").value;
  if (!id) return;
  if (!confirm("Delete this task? This cannot be undone.")) return;

  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Could not delete the task");
    closeModal();
    await loadBoard();
    showToast("Task deleted");
  } catch (err) {
    showToast(err.message, true);
  }
});

// ---------- Toast ----------

let toastTimer = null;
function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.className = `toast show ${isError ? "toast--error" : ""}`;
  toastTimer = setTimeout(() => {
    toastEl.className = "toast";
  }, 2600);
}

// ---------- Init ----------

loadBoard();
