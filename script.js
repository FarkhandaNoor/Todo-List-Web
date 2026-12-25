
/* =================================
   TASKLY - TASK MANAGEMENT
================================= */

// ===== 1. ELEMENTS =====

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskDescription = document.getElementById("task-description");

const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");

const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

const taskSummary = document.getElementById("task-summary");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");


// ===== 2. APPLICATION DATA =====

let tasks = JSON.parse(localStorage.getItem("tasklyTasks")) || [];

let currentFilter = "all";
let searchQuery = "";
let editingTaskId = null;


// ===== 3. SAVE TASKS =====

function saveTasks() {
    localStorage.setItem("tasklyTasks", JSON.stringify(tasks));
}


// ===== 4. UPDATE DATE =====

const currentDate = document.getElementById("current-date");

currentDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric"
});


// ===== 5. ADD NEW TASK =====

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();
    const description = taskDescription.value.trim();

    if (!title) return;

    if (editingTaskId !== null) {

        const task = tasks.find(task => task.id === editingTaskId);

        if (task) {
            task.title = title;
            task.description = description;
        }

        editingTaskId = null;

        taskForm.querySelector("button[type='submit']").textContent = "+ Add Task";

    } else {

        const newTask = {
            id: Date.now(),
            title: title,
            description: description,
            completed: false
        };

        tasks.unshift(newTask);
    }

    saveTasks();

    taskForm.reset();

    renderTasks();

});


// ===== 6. DISPLAY TASKS =====

function renderTasks() {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        const matchesSearch =
            task.title.toLowerCase().includes(searchQuery) ||
            task.description.toLowerCase().includes(searchQuery);

        return matchesFilter && matchesSearch;

    });


    filteredTasks.forEach(task => {

        const taskElement = document.createElement("div");

        taskElement.className = `task-item ${task.completed ? "completed" : ""}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Complete ${task.title}`);

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const content = document.createElement("div");
        content.className = "task-content";

        const title = document.createElement("h3");
        title.textContent = task.title;

        content.appendChild(title);

        if (task.description) {
            const description = document.createElement("p");
            description.textContent = task.description;
            content.appendChild(description);
        }

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        taskElement.appendChild(checkbox);
        taskElement.appendChild(content);
        taskElement.appendChild(actions);

        taskList.appendChild(taskElement);

    });


    // Empty state
    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";


    // Update statistics
    updateStatistics();

}


// ===== 7. UPDATE STATISTICS =====

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;

    taskSummary.textContent =
        `${total} ${total === 1 ? "task" : "tasks"}`;

}


// ===== 8. COMPLETE TASK =====

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;

    });

    saveTasks();
    renderTasks();

}


// ===== 9. DELETE TASK =====

function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    if (editingTaskId === id) {
        editingTaskId = null;
        taskForm.reset();
        taskForm.querySelector("button[type='submit']").textContent = "+ Add Task";
    }

    saveTasks();
    renderTasks();

}


// ===== 10. EDIT TASK =====

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    taskInput.value = task.title;
    taskDescription.value = task.description;

    editingTaskId = id;

    taskForm.querySelector("button[type='submit']").textContent = "Save Changes";

    taskInput.focus();

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ===== 11. FILTER TASKS =====

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderTasks();

    });

});


// ===== 12. SEARCH TASKS =====

searchInput.addEventListener("input", function() {

    searchQuery = this.value.trim().toLowerCase();

    renderTasks();

});


// ===== 13. INITIAL DISPLAY =====

renderTasks();
