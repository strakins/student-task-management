"use strict";

const els = {

    // Navigation
    views: document.querySelectorAll(".view"),
    navButtons: document.querySelectorAll(".nav-item"),

    // Form
    taskForm: document.getElementById("task-form"),
    taskId: document.getElementById("task-id"),
    taskTitle: document.getElementById("task-title"),
    taskDescription: document.getElementById("task-description"),
    taskCourse: document.getElementById("task-course"),
    taskDue: document.getElementById("task-due"),
    taskPriority: document.getElementById("task-priority"),
    taskCategory: document.getElementById("task-category"),

    formError: document.getElementById("form-error"),
    submitBtn: document.getElementById("submit-btn"),
    cancelBtn: document.getElementById("cancel-btn"),

    // Dashboard
    statTotal: document.getElementById("stat-total"),
    statPending: document.getElementById("stat-pending"),
    statCompleted: document.getElementById("stat-completed"),
    statOverdue: document.getElementById("stat-overdue"),

    recentList: document.getElementById("recent-list"),
    recentEmpty: document.getElementById("recent-empty"),

    categorySummary: document.getElementById("category-summary"),

    // All Tasks
    taskList: document.getElementById("task-list"),
    tasksEmpty: document.getElementById("tasks-empty"),
    resultCount: document.getElementById("result-count"),

    searchInput: document.getElementById("search-input"),
    filterStatus: document.getElementById("filter-status"),
    filterPriority: document.getElementById("filter-priority"),
    filterCategory: document.getElementById("filter-category"),
    clearFilters: document.getElementById("clear-filters")

};


const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");

// Toggle mobile navigation
navToggle.addEventListener("click", function() {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
});


// Close menu after selecting a page
function closeMobileMenu() {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
}




let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("studentTasks") || "[]"
    );
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    console.error("Could not load saved tasks:", error);
    tasks = [];
}


function saveTasks() {
    try {
        localStorage.setItem(
            "studentTasks",
            JSON.stringify(tasks)
        );
        return true;
    } catch (error) {
        console.error("Could not save tasks:", error);
        alert("Unable to save tasks. Check your browser storage.");
        return false;
    }
}


//  PAGE NAVIGATION  
function showView(viewId) {
    const selectedView = document.getElementById(viewId);
    if (!selectedView || !selectedView.classList.contains("view")) {
       return;
    }
    // Show selected page
    els.views.forEach((view) => {
        view.hidden = view.id !== viewId;
    });

    // Highlight active navigation
    els.navButtons.forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.view === viewId
        );
    });
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// Navigation event listeners

els.navButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
        event.preventDefault();
        showView(button.dataset.view);
        closeMobileMenu();
    });
});

// HELPER FUNCTIONS
function generateTaskId() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return Date.now().toString() +
        Math.random().toString(36).slice(2);
}

// Escape HTML to protect against injected markup
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Format date
function formatDate(dateString) {
    if (!dateString) return "No due date";
    const [year, month, day] = dateString.split("-");
    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Get today's date in YYYY-MM-DD format
function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Check whether a task is overdue
function isOverdue(task) {
    return (
        task.status !== "Completed" &&
        task.dueDate < getToday()
    );
}

// Determine task status
function getTaskStatus(task) {
    if (task.status === "Completed") {
        return "Completed";
    }
    if (isOverdue(task)) {
        return "Overdue";
    }
    return "Pending";
}

// FORM VALIDATION
function validateTaskForm() {
    const title = els.taskTitle.value.trim();
    const description = els.taskDescription.value.trim();
    const course = els.taskCourse.value.trim();
    const dueDate = els.taskDue.value;
    const priority = els.taskPriority.value;
    const category = els.taskCategory.value;

    // Clear previous error
    els.formError.textContent = "";
    // Required field validation
    if (!title || !course || !dueDate || !priority || !category) {
        return showFormError(
            "Please fill in all required fields."
        );
    }

    // Title validation
    if (title.length < 3) {
        return showFormError(
            "Task title must contain at least 3 characters.",
            els.taskTitle
        );
    }

    if (title.length > 80) {
        return showFormError(
            "Task title cannot exceed 80 characters.",
            els.taskTitle
        );
    }

    // Course validation
    if (course.length < 2) {
        return showFormError(
            "Course or subject must contain at least 2 characters.",
            els.taskCourse
        );
    }

    if (course.length > 60) {
        return showFormError(
            "Course or subject cannot exceed 60 characters.",
            els.taskCourse
        );
    }

    // Description validation
    if (description.length > 300) {
        return showFormError(
            "Description cannot exceed 300 characters.",
            els.taskDescription
        );
    }

    // Date validation
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        return showFormError(
            "Please enter a valid due date.",
            els.taskDue
        );
    }
    
    const [year, month, day] = dueDate.split("-").map(Number);
    const parsedDate = new Date(year, month - 1, day);
    // Validate the actual calendar date using local date components
    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.getFullYear() !== year ||
        parsedDate.getMonth() !== month - 1 ||
        parsedDate.getDate() !== day
    ) {
        return showFormError(
            "Please enter a valid calendar date.",
            els.taskDue
        );
    }

    // Prevent past dates when creating a new task
    // Existing overdue tasks can still be edited.
    const editing = Boolean(els.taskId.value);
    const originalTask = tasks.find(
        task => task.id === els.taskId.value
    );
    const dateChanged = originalTask &&
        originalTask.dueDate !== dueDate;

    if (!editing && dueDate < getToday()) {
        return showFormError(
            "Due date cannot be in the past.",
            els.taskDue
        );
    }

    if (editing && dateChanged && dueDate < getToday()) {
        return showFormError(
            "Please select today or a future due date.",
            els.taskDue
        );
    }

    // Validate priority
    if (!["Low", "Medium", "High"].includes(priority)) {
        return showFormError(
            "Please select a valid priority.",
            els.taskPriority
        );
    }

    // Validate category
    const validCategories = [
        "Assignments",
        "Projects",
        "Examinations",
        "Personal activities"
    ];

    if (!validCategories.includes(category)) {
        return showFormError(
            "Please select a valid category.",
            els.taskCategory
        );
    }

    return true;

}


// Display validation error
function showFormError(message, field = null) {
    els.formError.textContent = message;
    if (field) {
        field.focus();
    }
    return false;

}



//  FORM SUBMISSION


els.taskForm.addEventListener("submit", function(event) {
    event.preventDefault();
    // Validate form
    if (!validateTaskForm()) {
        return;
    }
    const taskId = els.taskId.value;
    const existingTask = tasks.find(
        task => task.id === taskId
    );

    // Create task object
    const taskData = {
        id: taskId || generateTaskId(),
        title: els.taskTitle.value.trim(),
        description: els.taskDescription.value.trim(),
        course: els.taskCourse.value.trim(),
        dueDate: els.taskDue.value,
        priority: els.taskPriority.value,
        category: els.taskCategory.value,
        status: existingTask?.status || "Pending",
        createdAt: existingTask?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    // Edit existing task
    if (taskId) {
        tasks = tasks.map(task => {
            return task.id === taskId
                ? taskData
                : task;
        });
    }

    // Create new task
    else {
        tasks.unshift(taskData);
    }

    // Save before clearing the form
    if (!saveTasks()) {
        return;
    }

    // Reset form
    resetTaskForm();

    // Refresh application
    refreshApplication();

    // Return to dashboard
    showView("dashboard");

    alert(
        taskId
            ? "Task updated successfully!"
            : "Task added successfully!"
    );

});

// RESET FORM
function resetTaskForm() {

    els.taskForm.reset();

    els.taskId.value = "";

    els.formError.textContent = "";

    els.submitBtn.textContent = "Add Task";

    els.cancelBtn.hidden = true;

}


//  CANCEL EDITING
  

els.cancelBtn.addEventListener("click", function() {

    resetTaskForm();

    showView("all-task");

});


// EDIT TASK
   

function editTask(taskId) {

    const task = tasks.find(
        task => task.id === taskId
    );

    if (!task) return;


    // Populate form with existing task information
    els.taskId.value = task.id;

    els.taskTitle.value = task.title;

    els.taskDescription.value = task.description || "";

    els.taskCourse.value = task.course;

    els.taskDue.value = task.dueDate;

    els.taskPriority.value = task.priority;

    els.taskCategory.value = task.category;


    // Change form button
    els.submitBtn.textContent = "Update Task";

    els.cancelBtn.hidden = false;

    els.formError.textContent = "";


    // Display form
    showView("add-task");

}


//DISPLAY RECENT TASK

function displayRecentTasks() {

    els.recentList.innerHTML = "";

    const recentTasks = tasks.slice(0, 5);

    els.recentEmpty.hidden = recentTasks.length > 0;

    recentTasks.forEach(task => {

        const status = getTaskStatus(task);

        const li = document.createElement("li");

        li.innerHTML = `

            <div>

                <div class="recent-title">
                    ${escapeHTML(task.title)}
                </div>

                <div class="recent-meta">

                    ${escapeHTML(task.course)}
                    &middot;
                    Due ${formatDate(task.dueDate)}

                </div>

            </div>

            <span class="badge badge-${status.toLowerCase()}">

                ${status === "Completed" ? "Done" : status}

            </span>

        `;

        els.recentList.appendChild(li);

    });

}


// UPDATE DASHBOARD STATISTICS
  

function updateDashboard() {

    const total = tasks.length;

    const pending = tasks.filter(
        task => getTaskStatus(task) === "Pending"
    ).length;

    const completed = tasks.filter(
        task => getTaskStatus(task) === "Completed"
    ).length;

    const overdue = tasks.filter(
        task => getTaskStatus(task) === "Overdue"
    ).length;


    // Update statistics
    els.statTotal.textContent = total;

    els.statPending.textContent = pending;

    els.statCompleted.textContent = completed;

    els.statOverdue.textContent = overdue;


    // Update category statistics
    const categoryCounts = {};

    tasks.forEach(task => {

        categoryCounts[task.category] =
            (categoryCounts[task.category] || 0) + 1;

    });


    document.querySelectorAll(
        ".category-count[data-category]"
    ).forEach(element => {

        const category = element.dataset.category;

        element.textContent = categoryCounts[category] || 0;

    });


    // Update recent tasks
    displayRecentTasks();

}


// DISPLAY ALL TASKS
  

function displayAllTasks() {
    const search = els.searchInput.value.trim().toLowerCase();
    const statusFilter = els.filterStatus.value;
    const priorityFilter = els.filterPriority.value;
    const categoryFilter = els.filterCategory.value;

    // Apply search and filters
    const filteredTasks = tasks.filter(task => {
        const searchableText = [
            task.title,
            task.course,
            task.description
        ].join(" ").toLowerCase();
        const matchesSearch = searchableText.includes(search);
        const matchesStatus =
            statusFilter === "all" ||
            getTaskStatus(task).toLowerCase() === statusFilter;

        const matchesPriority =
            priorityFilter === "all" ||
            task.priority === priorityFilter;

        const matchesCategory =
            categoryFilter === "all" ||
            task.category === categoryFilter;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesCategory
        );

    });


    // Clear previous task cards
    els.taskList.innerHTML = "";


    // Update result count
    els.resultCount.textContent =
        `Showing ${filteredTasks.length} of ${tasks.length} tasks`;

    // Display empty message
    els.tasksEmpty.hidden = filteredTasks.length > 0;

    filteredTasks.forEach(task => {
        const status = getTaskStatus(task);
        const card = document.createElement("article");
        card.className = `task-card priority-${task.priority.toLowerCase()}`;
        if (status === "Completed") {
            card.classList.add("is-completed");
        }
        if (status === "Overdue") {
            card.classList.add("is-overdue");
        }

        card.innerHTML = `
            <h3 class="task-title">
                ${escapeHTML(task.title)}
            </h3>
            <p class="task-description">
                ${escapeHTML(task.description || "No description provided.")}
            </p>
            <div class="task-meta">
                <span class="badge">
                    ${escapeHTML(task.course)}
                </span>
                <span class="badge">
                    ${escapeHTML(task.category)}
                </span>
                <span class="badge badge-${task.priority.toLowerCase()}">
                    ${escapeHTML(task.priority)} Priority
                </span>
                <span class="badge badge-${status.toLowerCase()}">
                    ${status}
                </span>
            </div>

            <p class="recent-meta">
                Due: ${formatDate(task.dueDate)}
            </p>

            <div class="task-actions">
                ${status !== "Completed" ? `
                    <button
                        type="button"
                        class="btn"
                        data-action="complete"
                        data-id="${escapeHTML(task.id)}"
                    >
                        Mark Completed
                    </button>

                ` : ""}

                <button
                    type="button"
                    class="btn"
                    data-action="edit"
                    data-id="${escapeHTML(task.id)}"
                >
                    Edit
                </button>
                <button
                    type="button"
                    class="btn"
                    data-action="delete"
                    data-id="${escapeHTML(task.id)}"
                >
                    Delete
                </button>

            </div>

        `;

        els.taskList.appendChild(card);
    });

}


//COMPLETE, EDIT AND DELETE TASKS
  

els.taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;


    const taskId = button.dataset.id;

    const action = button.dataset.action;


    // Mark task completed
    if (action === "complete") {

        tasks = tasks.map(task => {

            if (task.id === taskId) {

                return {
                    ...task,
                    status: "Completed",
                    updatedAt: new Date().toISOString()
                };

            }

            return task;

        });

    }


    // Edit task
    else if (action === "edit") {

        editTask(taskId);

        return;

    }


    // Delete task
    else if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        tasks = tasks.filter(
            task => task.id !== taskId
        );

    }


    // Save changes
    if (!saveTasks()) return;


    // Refresh everything
    refreshApplication();

});


// SEARCH AND FILTER EVENTS
  

els.searchInput.addEventListener("input", displayAllTasks);

els.filterStatus.addEventListener("change", displayAllTasks);

els.filterPriority.addEventListener("change", displayAllTasks);

els.filterCategory.addEventListener("change", displayAllTasks);


// Clear all filters
els.clearFilters.addEventListener("click", function() {

    els.searchInput.value = "";

    els.filterStatus.value = "all";

    els.filterPriority.value = "all";

    els.filterCategory.value = "all";


    displayAllTasks();

});


//REFRESH APPLICATION

function refreshApplication() {

    updateDashboard();

    displayAllTasks();

}


// 16. INITIALIZE APPLICATION
  
// Display dashboard when application starts
refreshApplication();

showView("dashboard");
