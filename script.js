// ===============================
// DARK MODE (saved in localStorage)
// ===============================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark", isDark);
    themeToggle.textContent = isDark ? "☀️" : "🌙";
}

applyTheme(localStorage.getItem("studenthub_theme"));

themeToggle.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem("studenthub_theme", next);
    applyTheme(next);
});


// ===============================
// SCROLL REVEAL ANIMATION
// ===============================

const revealElements = document.querySelectorAll(".reveal");

function revealOnScroll() {
    const revealPoint = 120;

    revealElements.forEach(element => {
        if (element.getBoundingClientRect().top < window.innerHeight - revealPoint) {
            element.classList.add("active");
        }
    });
}


// ===============================
// ANIMATED COUNTERS
// ===============================

const counters = document.querySelectorAll(".counter");
const statsSection = document.querySelector(".stats");
let counterStarted = false;

function formatCounter(target) {
    if (target === 100) return "100%";
    return target + "+";
}

function startCounters() {
    if (counterStarted) return;
    if (statsSection.getBoundingClientRect().top >= window.innerHeight - 100) return;

    counterStarted = true;

    counters.forEach(counter => {
        const target = parseInt(counter.dataset.target, 10);
        const increment = target / 100;
        let current = 0;

        const updateCounter = () => {
            current += increment;

            if (current < target) {
                counter.textContent = Math.ceil(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = formatCounter(target);
            }
        };

        updateCounter();
    });
}


// ===============================
// NAVBAR SHADOW + ACTIVE LINK
// ===============================

const navbar = document.querySelector(".navbar");
const navLinks = document.querySelectorAll(".nav-links a");
const linkedSections = Array.from(navLinks)
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

function updateNavbar() {
    navbar.classList.toggle("scrolled", window.scrollY > 50);

    let current = linkedSections[0].id;

    linkedSections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 150) {
            current = section.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle("active-link", link.getAttribute("href") === "#" + current);
    });
}


// One scroll listener drives every scroll effect
function onScroll() {
    revealOnScroll();
    startCounters();
    updateNavbar();
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();


// ===============================
// LOCAL STORAGE HELPERS
// ===============================

function load(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Builds an element and sets its text safely (no innerHTML with user input)
function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}


// ===============================
// TASK MANAGER
// ===============================

let tasks = load("studenthub_tasks");
let notes = load("studenthub_notes");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

function updateStats() {
    document.getElementById("taskCount").textContent = tasks.length;
    document.getElementById("completedCount").textContent =
        tasks.filter(task => task.completed).length;
    document.getElementById("noteCount").textContent = notes.length;
}

function renderTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.appendChild(createElement("li", "empty-message", "No tasks yet. Add your first one above!"));
    }

    tasks.forEach(task => {
        const li = createElement("li", "task-item");
        const label = createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            save("studenthub_tasks", tasks);
            renderTasks();
        });

        const text = createElement("span", task.completed ? "completed" : "", task.text);

        const deleteBtn = createElement("button", "delete-btn", "🗑");
        deleteBtn.type = "button";
        deleteBtn.setAttribute("aria-label", "Delete task");
        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            save("studenthub_tasks", tasks);
            renderTasks();
        });

        label.append(checkbox, text);
        li.append(label, deleteBtn);
        taskList.appendChild(li);
    });

    updateStats();
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = taskInput.value.trim();
    if (!text) return;

    tasks.push({ id: Date.now(), text, completed: false });
    taskInput.value = "";

    save("studenthub_tasks", tasks);
    renderTasks();
});


// ===============================
// STICKY NOTES
// ===============================

const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteBody = document.getElementById("noteBody");
const addNoteBtn = document.getElementById("addNoteBtn");
const notesContainer = document.getElementById("notesContainer");

let editingId = null;

function renderNotes() {
    notesContainer.innerHTML = "";

    if (notes.length === 0) {
        notesContainer.appendChild(createElement("p", "empty-message", "No notes yet."));
    }

    notes.forEach(note => {
        const card = createElement("div", "note-card");
        const buttons = createElement("div", "note-buttons");

        const editBtn = createElement("button", "edit-btn", "Edit");
        editBtn.type = "button";
        editBtn.addEventListener("click", () => {
            noteTitle.value = note.title;
            noteBody.value = note.body;
            editingId = note.id;
            addNoteBtn.textContent = "Update Note";
            noteTitle.focus();
        });

        const deleteBtn = createElement("button", "delete-btn", "Delete");
        deleteBtn.type = "button";
        deleteBtn.addEventListener("click", () => {
            notes = notes.filter(n => n.id !== note.id);
            if (editingId === note.id) resetNoteForm();
            save("studenthub_notes", notes);
            renderNotes();
        });

        buttons.append(editBtn, deleteBtn);
        card.append(
            createElement("h3", "", note.title),
            createElement("p", "", note.body),
            buttons
        );
        notesContainer.appendChild(card);
    });

    updateStats();
}

function resetNoteForm() {
    editingId = null;
    noteForm.reset();
    addNoteBtn.textContent = "Create Note";
}

noteForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = noteTitle.value.trim();
    const body = noteBody.value.trim();
    if (!title || !body) return;

    const existing = notes.find(n => n.id === editingId);

    if (existing) {
        existing.title = title;
        existing.body = body;
    } else {
        notes.push({ id: Date.now(), title, body });
    }

    resetNoteForm();
    save("studenthub_notes", notes);
    renderNotes();
});


// ===============================
// INITIAL LOAD
// ===============================

renderTasks();
renderNotes();

console.log(
    "%c🎓 StudentHub Loaded Successfully!",
    "color:#4f46e5; font-size:16px; font-weight:bold;"
);
