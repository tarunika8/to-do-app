
const API_URL = "/api/tasks";

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const totalCount = document.getElementById("totalCount");
const clearCompleted = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");


// Display current date
const today = new Date();

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });


// Display random motivational quote
const quotes = [
    "Small steps every day lead to big results.",
    "Make today count.",
    "Progress, not perfection.",
    "A little progress is still progress.",
    "Stay focused. Keep moving forward.",
    "Start where you are. Do what you can.",
    "Consistency is the key to success.",
    "One task at a time. One step closer.",
    "Believe in yourself and keep going.",
    "Great things take time. Keep going.",
    "Focus on the progress, not the pace.",
    "Dream big. Start small. Act now.",
];

const randomQuote = Math.floor(Math.random() * quotes.length);

document.getElementById("greeting").textContent =
    quotes[randomQuote];


// Tasks will come from MongoDB
let tasks = [];


// Current filter
let currentFilter = "all";


// Fetch tasks from backend
async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        tasks = await response.json();

        renderTasks();

    } catch (error) {
        console.error("Error loading tasks:", error);
        taskList.textContent = "Unable to load tasks. Please try again.";
    }
}


// Display tasks
function renderTasks() {

    taskList.innerHTML = "";

    totalCount.textContent = tasks.length;

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "completed") {
            return task.completed;
        }

        if (currentFilter === "progress") {
            return !task.completed;
        }

        return true;
    });


    if (filteredTasks.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "Nothing here yet. Enjoy the moment.";

        taskList.appendChild(message);

        return;
    }


    filteredTasks.forEach(task => {

        const taskItem = document.createElement("div");

        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }


        // Checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", async () => {

            try {

                const response = await fetch(
                    `${API_URL}/${task._id}`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            completed: checkbox.checked
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to update task");
                }

                await loadTasks();

            } catch (error) {

                console.error("Error updating task:", error);

                checkbox.checked = task.completed;

                alert("Unable to update task.");
            }
        });


        // Task title
        const title = document.createElement("span");

        title.className = "task-title";
        title.textContent = task.title;


        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", async () => {

            try {

                const response = await fetch(
                    `${API_URL}/${task._id}`,
                    {
                        method: "DELETE"
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to delete task");
                }

                await loadTasks();

            } catch (error) {

                console.error("Error deleting task:", error);

                alert("Unable to delete task.");
            }
        });


        // Add elements to task row
        taskItem.appendChild(checkbox);
        taskItem.appendChild(title);
        taskItem.appendChild(deleteButton);

        taskList.appendChild(taskItem);

    });
}


// Add a new task
taskForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        return;
    }

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                description: ""
            })
        });

        if (!response.ok) {
            throw new Error("Failed to create task");
        }

        taskInput.value = "";

        taskInput.focus();

        await loadTasks();

    } catch (error) {

        console.error("Error creating task:", error);

        alert("Unable to save task. Please try again.");
    }
});


// Filter buttons
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();
    });
});


// Clear completed tasks
clearCompleted.addEventListener("click", async () => {

    const completedTasks = tasks.filter(task => task.completed);

    try {

        for (const task of completedTasks) {

            const response = await fetch(
                `${API_URL}/${task._id}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                throw new Error("Failed to delete completed tasks");
            }
        }

        await loadTasks();

    } catch (error) {

        console.error("Error clearing completed tasks:", error);

        alert("Unable to clear completed tasks.");

        await loadTasks();
    }
});


// Initial load
loadTasks();
