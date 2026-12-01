
const API_URL = "/api/tasks";

// HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const totalCount = document.getElementById("totalCount");
const clearCompleted = document.getElementById("clearCompleted");

const filterButtons = document.querySelectorAll(".filter-btn");

const calendarDays = document.getElementById("calendarDays");
const monthSelect = document.getElementById("monthSelect");
const yearSelect = document.getElementById("yearSelect");

const taskPage = document.getElementById("taskPage");

const todayButton = document.getElementById("todayButton");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const prevDay = document.getElementById("prevDay");
const nextDay = document.getElementById("nextDay");


// Date helpers
function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);

    return new Date(year, month - 1, day);
}

function formatDisplayDate(date) {
    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}


// Current date
const today = new Date();
today.setHours(0, 0, 0, 0);

const todayKey = formatDateKey(today);

// Selected date
let selectedDate = new Date(today);

// Calendar month being displayed
let calendarMonth = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    1
);


// Tasks
let tasks = [];

let currentFilter = "all";


// Motivational quotes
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
    "Dream big. Start small. Act now."
];

document.getElementById("greeting").textContent =
    quotes[Math.floor(Math.random() * quotes.length)];


// Populate month selector
const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

months.forEach((month, index) => {
    const option = document.createElement("option");

    option.value = index;
    option.textContent = month;

    monthSelect.appendChild(option);
});


// Populate year selector
const currentYear = today.getFullYear();

for (let year = currentYear - 10; year <= currentYear + 10; year++) {
    const option = document.createElement("option");

    option.value = year;
    option.textContent = year;

    yearSelect.appendChild(option);
}


// Get tasks belonging to selected date
function getSelectedDateTasks() {
    const selectedKey = formatDateKey(selectedDate);

    return tasks.filter(task => {
        // Older tasks without a date are kept on today's page
        const taskDate = task.date || todayKey;

        return taskDate === selectedKey;
    });
}


// Calendar rendering
function renderCalendar() {

    calendarDays.innerHTML = "";

    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    monthSelect.value = month;
    yearSelect.value = year;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("span");

        empty.className = "calendar-empty";

        calendarDays.appendChild(empty);
    }

    // Calendar dates
    for (let day = 1; day <= daysInMonth; day++) {

        const date = new Date(year, month, day);
        const dateKey = formatDateKey(date);

        const button = document.createElement("button");

        button.type = "button";
        button.className = "calendar-day";
        button.textContent = day;

        // Selected date
        if (dateKey === formatDateKey(selectedDate)) {
            button.classList.add("selected");
        }

        // Today's date
        if (dateKey === todayKey) {
            button.classList.add("today");
        }

        // Dates that have tasks
        const hasTasks = tasks.some(task => {
            return (task.date || todayKey) === dateKey;
        });

        if (hasTasks) {
            button.classList.add("has-tasks");
        }

        // Select a date
        button.addEventListener("click", () => {
            selectDate(date);
        });

        calendarDays.appendChild(button);
    }
}


// Update date selection
function selectDate(date, animate = true) {

    const newDate = new Date(date);
    newDate.setHours(0, 0, 0, 0);

    if (
        formatDateKey(newDate) === formatDateKey(selectedDate)
    ) {
        return;
    }

    selectedDate = newDate;

    calendarMonth = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
    );

    renderCalendar();
    renderTasks();

    if (animate) {
        playPageTurn();
    }
}


// Page-turn animation
function playPageTurn() {

    taskPage.classList.remove("turning");

    // Restart animation
    void taskPage.offsetWidth;

    taskPage.classList.add("turning");

    setTimeout(() => {
        taskPage.classList.remove("turning");
    }, 700);
}


// Update date information
function updateDateInformation() {

    const selectedKey = formatDateKey(selectedDate);

    document.getElementById("currentDate").textContent =
        formatDisplayDate(selectedDate);

    document.getElementById("selectedDate").textContent =
        formatDisplayDate(selectedDate);

    document.getElementById("taskHeading").textContent =
        selectedKey === todayKey
            ? "Today's tasks"
            : "Daily tasks";

    // Calculate day number in the year
    const startOfYear = new Date(
        selectedDate.getFullYear(), 0, 1
    );

    const dayNumber = Math.floor(
        (Date.UTC(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate()
        ) - Date.UTC(
            startOfYear.getFullYear(),
            0,
            1
        )) / 86400000
    ) + 1;

    const daysInYear =
        new Date(selectedDate.getFullYear(), 1, 29).getDate() === 29
            ? 366
            : 365;

    document.getElementById("dayNumber").textContent =
        `Day ${dayNumber} / ${daysInYear}`;
}


// Render tasks
function renderTasks() {

    taskList.innerHTML = "";

    updateDateInformation();

    const dateTasks = getSelectedDateTasks();

    totalCount.textContent = dateTasks.length;

    const filteredTasks = dateTasks.filter(task => {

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
        message.textContent =
            "Nothing here yet. Enjoy the moment.";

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
        deleteButton.textContent = "×";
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


        taskItem.appendChild(checkbox);
        taskItem.appendChild(title);
        taskItem.appendChild(deleteButton);

        taskList.appendChild(taskItem);
    });
}


// Load tasks from MongoDB
async function loadTasks() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        tasks = await response.json();

        renderCalendar();
        renderTasks();

    } catch (error) {

        console.error("Error loading tasks:", error);

        taskList.textContent =
            "Unable to load tasks. Please try again.";
    }
}


// Add a task to the selected date
taskForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) {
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
                description: "",
                date: formatDateKey(selectedDate)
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


// Clear completed tasks for selected date only
clearCompleted.addEventListener("click", async () => {

    const completedTasks = getSelectedDateTasks().filter(
        task => task.completed
    );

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


// Previous and next month
prevMonth.addEventListener("click", () => {

    calendarMonth.setMonth(calendarMonth.getMonth() - 1);

    renderCalendar();
});

nextMonth.addEventListener("click", () => {

    calendarMonth.setMonth(calendarMonth.getMonth() + 1);

    renderCalendar();
});


// Month and year selectors
monthSelect.addEventListener("change", () => {

    calendarMonth.setMonth(Number(monthSelect.value));

    renderCalendar();
});

yearSelect.addEventListener("change", () => {

    calendarMonth.setFullYear(Number(yearSelect.value));

    renderCalendar();
});


// Previous and next day
prevDay.addEventListener("click", () => {

    const date = new Date(selectedDate);

    date.setDate(date.getDate() - 1);

    selectDate(date);
});

nextDay.addEventListener("click", () => {

    const date = new Date(selectedDate);

    date.setDate(date.getDate() + 1);

    selectDate(date);
});


// Go to today
todayButton.addEventListener("click", () => {

    selectDate(today);
});


// Initial load
renderCalendar();
loadTasks();
