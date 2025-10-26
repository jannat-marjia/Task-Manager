const API_URL = "https://6835ebf2664e72d28e3f502d.mockapi.io/tasks";

const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const updateBtn = document.getElementById("update-btn");
const cancelBtn = document.getElementById("cancel-btn");
const updateControl = document.getElementById("update-controls");
const errorMessage = document.getElementById("error-message");
const loading = document.getElementById("loading");
const tasksList = document.getElementById("tasks-list");

let editingTaskId = null;

//Show Error Message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.style.display = "block";

  setTimeout(() => {
    errorMessage.style.display = "none";
  }, 3000);
}

//Fetch all tasks: Read
async function fetchTasks() {
  loading.style.display = "block";
  tasksList.innerHTML = "";

  try {
    const response = await fetch(API_URL);
    const tasks = await response.json();
    console.log(tasks);

    loading.style.display = "none";

    if (tasks.length === 0) {
      tasksList.innerHTML = `<div class="empty-state">No tasks yet. Add one to get started!</div>`;
    }

    tasks.forEach((task, _i) => {
      const li = createTasksElement(task, _i);
      tasksList.appendChild(li);
    });
  } catch (error) {
    loading.style.display = "none";
    showError("Failed to laod tasks");
    console.log(error);
  }
}

// Creating InnerHTML for the card of the tasks list
function createTasksElement(task, index) {
  const li = document.createElement("li");
  li.className = "task-item";

  const completionBtn = task.completed
    ? `<button class="btn-undone" onclick="toggleComplete('${task.id}', ${task.completed})">Undo</button>`
    : `<button class="btn-done"  onclick="toggleComplete('${task.id}', ${task.completed})">Done</button>`;

  li.innerHTML = `
    <div class="task-content">
            <div class="task-title">${task.title}</div>
            <div class="task-id">${index + 1}</div>
          </div>

          <div class="task-actions">
            ${completionBtn}
            <button class="btn-edit" onclick="editTask('${task.id}', '${
    task.title
  }')">Edit</button>
            <button class="btn-delete" onclick="deleteTask('${
              task.id
            }')">Delete</button>
          </div>
    
    `;

  return li;
}

// Create new Task (CREATE)
async function createTask() {
  const title = taskInput.value;

  if (!title) {
    showError("Please enter a task title");
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        title,
        completed: false,
      }),
    });

    if (response.ok) {
      taskInput.value = "";
      fetchTasks();
    }
  } catch (error) {
    loading.style.display = "none";
    showError("Failed to create tasks");
    console.log(error);
  }
}

// Edit Task: UPDATE
function editTask(id, title) {
  editingTaskId = id;
  taskInput.value = title;
  addBtn.style.display = "none";
  updateControl.style.display = "block";
  taskInput.focus();
}

// revese update controls
function cancelEdit() {
  editingTaskId = null;
  taskInput.value = "";
  addBtn.style.display = "block";
  updateControl.style.display = "none";
}
// update task

async function updateTask() {
  const title = taskInput.value;

  if (!title) {
    showError("Please enter a title");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${editingTaskId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    });

    if (response.ok) {
      cancelEdit();
      fetchTasks();
    }
  } catch (error) {
    loading.style.display = "none";
    showError("Failed to update task");
    console.log(error);
  }
}

async function toggleComplete(id, currentStatus) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed: !currentStatus }),
    });

    if (response.ok) {
      fetchTasks();
    }
  } catch (error) {
    loading.style.display = "none";
    showError("Failed to update task");
    console.log(error);
  }
}

// Detete Task (DELETE)

async function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      fetchTasks();
    }
  } catch (error) {
    loading.style.display = "none";
    showError("Failed to delete task");
    console.log(error);
  }
}

addBtn.addEventListener("click", createTask);
updateBtn.addEventListener("click", updateTask);
cancelBtn.addEventListener("click", cancelEdit);

fetchTasks();
