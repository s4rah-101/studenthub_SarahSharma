// =====================================================
// StudentHub - script.js
// Sections:
//   1. Helpers (storage, elements, toasts)
//   2. Theme toggle
//   3. Mobile menu + navbar
//   4. Dashboard: tasks, notes, stats, progress
//   5. Pomodoro timer
//   6. Habit tracker
//   7. Quick links
//   8. GSAP animations (only if GSAP loaded)
// =====================================================

const hasGSAP = typeof window.gsap !== "undefined";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const animate = hasGSAP && !prefersReducedMotion;

if (hasGSAP && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
}


// =====================================================
// 1. HELPERS
// =====================================================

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

// Like load(), but for a saved object ({...}) instead of a list
function loadObject(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch {
        return {};
    }
}

// Today's date as "YYYY-MM-DD" (local time), used for daily resets
function todayKey(date = new Date()) {
    return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0");
}

// Builds an element and sets its text safely (never innerHTML with user input)
function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

// Small line icon built with DOM methods (no innerHTML)
function svgIcon(pathData, sizeClass = "size-4") {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "ico " + sizeClass);
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", pathData);
    svg.appendChild(path);
    return svg;
}

function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Small pop-up message in the corner
const toastContainer = document.getElementById("toastContainer");

// Optional action adds a button, e.g. { label: "Undo", onClick: () => ... }
function showToast(message, action) {
    const toast = createElement("div",
        "flex items-center gap-2.5 rounded-xl bg-ink py-3 pl-[18px] text-[.95rem] text-paper shadow-soft " +
        (action ? "pointer-events-auto pr-2" : "pr-[18px]"));
    toast.append(createElement("span", "size-[7px] shrink-0 rounded-full bg-accent"), createElement("span", "", message));

    let timeline = null;
    let timer = null;
    const dismiss = () => {
        if (timeline) timeline.kill();
        clearTimeout(timer);
        toast.remove();
    };

    if (action) {
        const button = createElement("button",
            "ml-1 rounded-lg bg-paper/15 px-3 py-1 font-semibold text-paper transition hover:bg-paper/25", action.label);
        button.type = "button";
        button.addEventListener("click", () => {
            dismiss();
            action.onClick();
        });
        toast.appendChild(button);
    }

    toastContainer.appendChild(toast);

    // Keep at most 3 toasts on screen
    while (toastContainer.children.length > 3) {
        toastContainer.firstElementChild.remove();
    }

    // Toasts with an Undo button stay longer so there's time to click it
    const seconds = action ? 5 : 2.2;

    if (animate) {
        timeline = gsap.timeline({ onComplete: () => toast.remove() })
            .from(toast, { y: 16, opacity: 0, duration: 0.35, ease: "power2.out" })
            .to(toast, { y: 8, opacity: 0, duration: 0.3, ease: "power2.in" }, "+=" + seconds);
    } else {
        timer = setTimeout(dismiss, (seconds + 0.4) * 1000);
    }
}

// Puts a deleted item back where it was (used by the Undo buttons)
function restoreAt(list, item, index) {
    list.splice(Math.min(index, list.length), 0, item);
}


// =====================================================
// 2. THEME TOGGLE (saved in localStorage)
// =====================================================

const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle.querySelector(".theme-icon");

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark", isDark);
}

applyTheme(localStorage.getItem("studenthub_theme"));

themeToggle.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem("studenthub_theme", next);

    if (animate) {
        gsap.timeline()
            .to(themeIcon, { rotate: 90, opacity: 0, duration: 0.2, ease: "power2.in" })
            .add(() => applyTheme(next))
            .fromTo(themeIcon, { rotate: -90, opacity: 0 }, { rotate: 0, opacity: 1, duration: 0.3, ease: "power2.out" });
    } else {
        applyTheme(next);
    }
});


// =====================================================
// 3. MOBILE MENU + NAVBAR
// =====================================================

const navbar = document.querySelector(".navbar");
const menuToggle = document.getElementById("menuToggle");
const navLinksList = document.getElementById("navLinks");
const navLinks = navLinksList.querySelectorAll("a");

function setMenu(open) {
    navbar.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");

    if (animate && open) {
        gsap.fromTo(navLinksList.children,
            { y: -12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: "power2.out" });
    }
}

menuToggle.addEventListener("click", () => {
    setMenu(!navbar.classList.contains("menu-open"));
});

navLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));

// Highlight the nav link of the section currently on screen
const linkedSections = Array.from(navLinks)
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

const backToTop = document.getElementById("backToTop");
let lastScrollY = window.scrollY;

function onScroll() {
    const y = window.scrollY;

    navbar.classList.toggle("scrolled", y > 50);

    // Hide navbar when scrolling down, show it when scrolling up
    const hide = y > lastScrollY && y > 400 && !navbar.classList.contains("menu-open");
    navbar.classList.toggle("nav-hidden", hide);
    lastScrollY = y;

    backToTop.classList.toggle("visible", y > 700);

    let current = linkedSections[0].id;
    linkedSections.forEach(section => {
        if (y >= section.offsetTop - 160) current = section.id;
    });

    navLinks.forEach(link => {
        link.classList.toggle("active-link", link.getAttribute("href") === "#" + current);
    });
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


// Duplicate the marquee items so the CSS loop is seamless
const marqueeTrack = document.querySelector(".marquee-track");
Array.from(marqueeTrack.children).forEach(item => {
    const copy = item.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    marqueeTrack.appendChild(copy);
});


// =====================================================
// 4. DASHBOARD
// =====================================================

let tasks = load("studenthub_tasks");
let notes = load("studenthub_notes");
let taskFilter = "all";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter-btn");
const tasksLeft = document.getElementById("tasksLeft");
const clearDoneBtn = document.getElementById("clearDone");

const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteBody = document.getElementById("noteBody");
const addNoteBtn = document.getElementById("addNoteBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const notesContainer = document.getElementById("notesContainer");
let editingId = null;

// ---------- Stats + progress ----------

const statElements = {
    taskCount: document.getElementById("taskCount"),
    completedCount: document.getElementById("completedCount"),
    noteCount: document.getElementById("noteCount"),
    focusCount: document.getElementById("focusCount")
};

function setStat(element, value) {
    if (element.textContent === String(value)) return;
    element.textContent = value;

    if (animate) {
        gsap.fromTo(element, { y: -6, opacity: 0.4 },
            { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" });
    }
}

function updateStats() {
    const done = tasks.filter(task => task.completed).length;
    const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

    setStat(statElements.taskCount, tasks.length);
    setStat(statElements.completedCount, done);
    setStat(statElements.noteCount, notes.length);

    const left = tasks.length - done;
    tasksLeft.textContent = tasks.length === 0 ? "" :
        left === 0 ? "All done for now" : left + (left === 1 ? " task" : " tasks") + " left";
    clearDoneBtn.hidden = done === 0;

    document.getElementById("progressText").textContent = percent + "%";
    document.getElementById("progressBar").setAttribute("aria-valuenow", percent);

    const fill = document.getElementById("progressFill");
    if (animate) {
        gsap.to(fill, { width: percent + "%", duration: 0.8, ease: "power3.out" });
    } else {
        fill.style.width = percent + "%";
    }
}

// ---------- Tasks ----------

function visibleTasks() {
    if (taskFilter === "active") return tasks.filter(task => !task.completed);
    if (taskFilter === "completed") return tasks.filter(task => task.completed);
    return tasks;
}

function removeWithAnimation(element, onDone) {
    if (!animate) return onDone();

    gsap.to(element, {
        x: 60, opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, marginBottom: 0,
        duration: 0.4, ease: "power2.in", onComplete: onDone
    });
}

function renderTasks(newTaskId) {
    taskList.innerHTML = "";
    const list = visibleTasks();

    if (list.length === 0) {
        const message = tasks.length === 0
            ? "No tasks yet. Add your first one above!"
            : "Nothing here for this filter.";
        taskList.appendChild(createElement("li", "empty-message", message));
    }

    list.forEach(task => {
        const li = createElement("li",
            "task-item flex min-h-[54px] items-center justify-between gap-2 overflow-hidden border-b border-dashed border-line px-1 py-2" +
            (task.completed ? " is-done" : ""));
        li.dataset.id = task.id;
        const label = createElement("label", "flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1 [overflow-wrap:anywhere]");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "size-[19px] shrink-0 cursor-pointer accent-accent";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            save("studenthub_tasks", tasks);

            if (task.completed) showToast("Nice, one less thing to do");

            if (animate) {
                gsap.fromTo(li, { x: 4 }, { x: 0, duration: 0.3, ease: "power2.out" });
            }

            renderTasksAfter(li);
        });

        const text = createElement("span", "task-text transition-colors", task.text);

        const editBtn = createElement("button", "icon-btn");
        editBtn.appendChild(svgIcon("M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"));
        editBtn.type = "button";
        editBtn.title = "Edit";
        editBtn.setAttribute("aria-label", "Edit task: " + task.text);
        editBtn.addEventListener("click", () => editTask(task, li));

        const deleteBtn = createElement("button", "icon-btn");
        deleteBtn.appendChild(svgIcon("M6 6l12 12M18 6 6 18"));
        deleteBtn.type = "button";
        deleteBtn.title = "Delete";
        deleteBtn.setAttribute("aria-label", "Delete task: " + task.text);
        deleteBtn.addEventListener("click", () => {
            removeWithAnimation(li, () => {
                const index = tasks.findIndex(t => t.id === task.id);
                tasks = tasks.filter(t => t.id !== task.id);
                save("studenthub_tasks", tasks);
                renderTasks();
                showToast("Task deleted", {
                    label: "Undo",
                    onClick: () => {
                        restoreAt(tasks, task, index);
                        save("studenthub_tasks", tasks);
                        renderTasks(task.id);
                    }
                });
            });
        });

        const actions = createElement("div", "flex shrink-0 items-center");
        actions.append(editBtn, deleteBtn);

        label.append(checkbox, text);
        li.append(label, actions);
        taskList.appendChild(li);

        if (animate && task.id === newTaskId) {
            gsap.from(li, { y: -10, opacity: 0, duration: 0.4, ease: "power2.out" });
        }
    });

    updateStats();
}

// Swap a task's text for an input. Enter or clicking away saves, Esc cancels.
function editTask(task, li) {
    const input = createElement("input", "field h-10 min-w-0 flex-1 px-3 py-1.5");
    input.value = task.text;
    input.maxLength = 120;
    input.setAttribute("aria-label", "Edit task");

    li.replaceChildren(input);
    input.focus();
    input.select();

    let finished = false;
    const finish = keep => {
        if (finished) return;
        finished = true;

        const text = input.value.trim();
        if (keep && text && text !== task.text) {
            task.text = text;
            save("studenthub_tasks", tasks);
            showToast("Task updated");
        }

        renderTasks();
        // Put keyboard focus back on the same task
        const edited = taskList.querySelector(`[data-id="${task.id}"] .icon-btn`);
        if (edited) edited.focus();
    };

    input.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            finish(true);
        } else if (event.key === "Escape") {
            finish(false);
        }
    });
    input.addEventListener("blur", () => finish(true));
}

// Remove every finished task at once (with Undo)
clearDoneBtn.addEventListener("click", () => {
    const removed = tasks
        .map((task, index) => ({ task, index }))
        .filter(entry => entry.task.completed);
    if (removed.length === 0) return;

    tasks = tasks.filter(task => !task.completed);
    save("studenthub_tasks", tasks);
    renderTasks();

    showToast("Cleared " + removed.length + (removed.length === 1 ? " task" : " tasks"), {
        label: "Undo",
        onClick: () => {
            removed.forEach(({ task, index }) => restoreAt(tasks, task, index));
            save("studenthub_tasks", tasks);
            renderTasks();
        }
    });
});

// When a task changes state under a filter, let the click animation finish first
function renderTasksAfter(li) {
    const leavesFilter = taskFilter !== "all";
    if (leavesFilter) {
        removeWithAnimation(li, () => renderTasks());
    } else {
        li.classList.toggle("is-done");
        updateStats();
    }
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {
        if (animate) gsap.fromTo(taskInput, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
        taskInput.focus();
        return;
    }

    const task = { id: newId(), text, completed: false };
    tasks.unshift(task);
    taskInput.value = "";

    if (taskFilter === "completed") setFilter("all");

    save("studenthub_tasks", tasks);
    renderTasks(task.id);
    showToast("Task added");
});

function setFilter(filter) {
    taskFilter = filter;
    filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === filter));
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        setFilter(button.dataset.filter);
        renderTasks();

        if (animate) {
            gsap.from(taskList.children, { y: 12, opacity: 0, duration: 0.3, stagger: 0.04, ease: "power2.out" });
        }
    });
});

// ---------- Notes ----------

const NOTE_COLORS = ["bg-butter", "bg-sage", "bg-sky", "bg-lilac"];

function renderNotes(newNoteId) {
    notesContainer.innerHTML = "";

    if (notes.length === 0) {
        notesContainer.appendChild(createElement("p", "empty-message", "No notes yet."));
    }

    notes.forEach((note, index) => {
        // The whole card is clickable: click (or Enter) to edit it
        const card = createElement("div",
            "note-card tape-sm group relative cursor-pointer rounded-sm px-4 pt-[22px] pb-3.5 text-coal " +
            "shadow-[0_6px_14px_-8px_rgba(35,32,28,.35)] [overflow-wrap:anywhere] transition duration-300 " +
            "odd:-rotate-1 even:rotate-1 hover:-translate-y-0.5 hover:rotate-0 " +
            "[&.is-editing]:rotate-0 [&.is-editing]:ring-2 [&.is-editing]:ring-accent [&.is-editing]:ring-offset-2 [&.is-editing]:ring-offset-surface " +
            NOTE_COLORS[index % NOTE_COLORS.length]);
        card.dataset.id = note.id;
        card.tabIndex = 0;
        card.title = "Click to edit";
        card.classList.toggle("is-editing", note.id === editingId);

        card.addEventListener("click", () => startEditing(note));
        card.addEventListener("keydown", event => {
            if (event.target === card && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                startEditing(note);
            }
        });

        const deleteBtn = createElement("button",
            "absolute top-1 right-1 grid size-8 place-items-center rounded-md text-coal/50 transition hover:bg-white/60 hover:text-coal");
        deleteBtn.type = "button";
        deleteBtn.setAttribute("aria-label", "Delete note: " + note.title);
        deleteBtn.appendChild(svgIcon("M6 6l12 12M18 6 6 18", "size-3.5"));
        deleteBtn.addEventListener("click", event => {
            event.stopPropagation(); // don't also open the note for editing

            const finish = () => {
                const index = notes.findIndex(n => n.id === note.id);
                notes = notes.filter(n => n.id !== note.id);
                if (editingId === note.id) resetNoteForm();
                save("studenthub_notes", notes);
                renderNotes();
                showToast("Note deleted", {
                    label: "Undo",
                    onClick: () => {
                        restoreAt(notes, note, index);
                        save("studenthub_notes", notes);
                        renderNotes(note.id);
                    }
                });
            };

            if (animate) {
                gsap.to(card, { y: 10, opacity: 0, duration: 0.3, ease: "power2.in", onComplete: finish });
            } else {
                finish();
            }
        });

        card.append(
            createElement("h3", "mb-1 pr-5 text-lg font-semibold", note.title),
            createElement("p", "text-[.93rem] whitespace-pre-wrap opacity-85", note.body),
            createElement("span", "mt-1.5 block font-hand text-lg leading-none opacity-0 transition group-hover:opacity-60 group-focus-visible:opacity-60",
                "click to edit"),
            deleteBtn
        );
        notesContainer.appendChild(card);

        if (animate && note.id === newNoteId) {
            gsap.from(card, { y: -12, rotate: -4, opacity: 0, duration: 0.5, ease: "power3.out" });
        }
    });

    updateStats();
}

// Outline the note that is open in the form
function markEditingNote() {
    notesContainer.querySelectorAll(".note-card").forEach(card => {
        card.classList.toggle("is-editing", card.dataset.id === editingId);
    });
}

function startEditing(note) {
    noteTitle.value = note.title;
    noteBody.value = note.body;
    editingId = note.id;
    addNoteBtn.textContent = "Update Note";
    cancelEditBtn.hidden = false;
    markEditingNote();

    noteForm.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
    noteTitle.focus({ preventScroll: true });
}

function resetNoteForm() {
    editingId = null;
    noteForm.reset();
    addNoteBtn.textContent = "Create Note";
    cancelEditBtn.hidden = true;
    markEditingNote();
}

cancelEditBtn.addEventListener("click", resetNoteForm);

// Ctrl/Cmd + Enter saves the note, Esc cancels editing
noteForm.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        noteForm.requestSubmit();
    } else if (event.key === "Escape" && editingId) {
        resetNoteForm();
    }
});

noteForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = noteTitle.value.trim();
    const body = noteBody.value.trim();

    if (!title || !body) {
        const empty = !title ? noteTitle : noteBody;
        if (animate) gsap.fromTo(empty, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
        empty.focus();
        return;
    }

    const existing = notes.find(n => n.id === editingId);
    let animateId;

    if (existing) {
        existing.title = title;
        existing.body = body;
        animateId = existing.id;
        showToast("Note updated");
    } else {
        const note = { id: newId(), title, body };
        notes.unshift(note);
        animateId = note.id;
        showToast("Note created");
    }

    resetNoteForm();
    save("studenthub_notes", notes);
    renderNotes(animateId);
});

renderTasks();
renderNotes();

// ---------- Today's date + greeting ----------

function showToday() {
    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "good morning" : hour < 17 ? "good afternoon" : "good evening";
    const date = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

    const line = document.getElementById("todayLine");
    line.textContent = date + " · ";
    line.appendChild(createElement("strong", "font-hand text-[1.45rem] leading-none font-semibold text-accent not-italic", greeting));
}

showToday();


// =====================================================
// POMODORO TIMER
// 25 min focus / 5 min break. The countdown uses timestamps
// (not a counter), so it stays accurate in background tabs.
// Saved: today's session count, the mode, time left, and
// when a running timer ends, so a refresh doesn't lose it.
// =====================================================

const POMO_KEY = "studenthub_pomodoro";
const POMO_MINUTES = { focus: 25, break: 5 };
const RING_LENGTH = 2 * Math.PI * 54; // circumference of the ring (r = 54)
const pageTitle = document.title;

const pomoTime = document.getElementById("pomoTime");
const pomoLabel = document.getElementById("pomoLabel");
const pomoRing = document.getElementById("pomoRing");
const pomoStart = document.getElementById("pomoStart");
const pomoPause = document.getElementById("pomoPause");
const pomoReset = document.getElementById("pomoReset");
const pomoCount = document.getElementById("pomoCount");
const pomoDots = document.getElementById("pomoDots");
const pomoModeButtons = document.querySelectorAll(".pomo-mode");

const savedPomo = loadObject(POMO_KEY);
const pomo = {
    date: typeof savedPomo.date === "string" ? savedPomo.date : todayKey(),
    sessions: Number.isInteger(savedPomo.sessions) ? savedPomo.sessions : 0,
    mode: savedPomo.mode === "break" ? "break" : "focus",
    remaining: typeof savedPomo.remaining === "number" ? savedPomo.remaining : null, // ms left when paused
    endsAt: typeof savedPomo.endsAt === "number" ? savedPomo.endsAt : null         // timestamp while running
};
let pomoInterval = null;

function pomoDuration(mode = pomo.mode) {
    return POMO_MINUTES[mode] * 60 * 1000;
}

if (pomo.remaining === null || pomo.remaining > pomoDuration()) {
    pomo.remaining = pomoDuration();
}

function savePomo() {
    localStorage.setItem(POMO_KEY, JSON.stringify(pomo));
}

// Session count starts again from 0 on a new day
function rollPomoDay() {
    const today = todayKey();
    if (pomo.date !== today) {
        pomo.date = today;
        pomo.sessions = 0;
        savePomo();
    }
}

function timeLeft() {
    return pomo.endsAt ? Math.max(0, pomo.endsAt - Date.now()) : pomo.remaining;
}

function formatTime(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function renderPomo() {
    rollPomoDay();

    const left = timeLeft();
    const running = pomo.endsAt !== null;
    const isFocus = pomo.mode === "focus";

    pomoTime.textContent = formatTime(left);
    pomoRing.style.strokeDashoffset = RING_LENGTH * (1 - left / pomoDuration());

    if (running) {
        pomoLabel.textContent = isFocus ? "focusing..." : "on a break";
    } else if (left < pomoDuration()) {
        pomoLabel.textContent = "paused";
    } else {
        pomoLabel.textContent = isFocus ? "ready to focus" : "ready for a break";
    }

    pomoStart.disabled = running;
    pomoPause.disabled = !running;
    pomoModeButtons.forEach(button => button.classList.toggle("active", button.dataset.mode === pomo.mode));

    // Session count: number + a small dot per session (up to 8)
    pomoCount.textContent = pomo.sessions;
    pomoDots.innerHTML = "";
    for (let i = 0; i < Math.min(pomo.sessions, 8); i++) {
        pomoDots.appendChild(createElement("span", "size-2 rounded-full bg-accent"));
    }
    setStat(statElements.focusCount, pomo.sessions);

    // Show the countdown in the browser tab while running
    document.title = running ? formatTime(left) + " · " + (isFocus ? "Focus" : "Break") + " | StudentHub" : pageTitle;
}

function tickPomo() {
    if (timeLeft() <= 0) {
        finishPomo(true);
    } else {
        renderPomo();
    }
}

function startPomo() {
    if (pomo.endsAt) return;
    pomo.endsAt = Date.now() + pomo.remaining;
    savePomo();
    clearInterval(pomoInterval);
    pomoInterval = setInterval(tickPomo, 250);
    renderPomo();
}

function pausePomo() {
    if (!pomo.endsAt) return;
    pomo.remaining = timeLeft();
    pomo.endsAt = null;
    clearInterval(pomoInterval);
    savePomo();
    renderPomo();
}

function setPomoMode(mode) {
    clearInterval(pomoInterval);
    pomo.mode = mode;
    pomo.endsAt = null;
    pomo.remaining = pomoDuration(mode);
    savePomo();
    renderPomo();
}

// A focus or break period ran out
function finishPomo(withSound) {
    clearInterval(pomoInterval);
    rollPomoDay();

    if (pomo.mode === "focus") {
        pomo.sessions++;
        showToast("Focus session done. Take a 5 minute break.");
        pomo.mode = "break";
    } else {
        showToast("Break's over. Ready for the next session?");
        pomo.mode = "focus";
    }

    pomo.endsAt = null;
    pomo.remaining = pomoDuration();
    savePomo();
    renderPomo();

    if (withSound) playChime();

    if (animate) {
        gsap.fromTo(pomoCount, { y: -8, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" });
    }
}

// Soft two-note chime (Web Audio, no sound file needed)
function playChime() {
    try {
        const audio = new (window.AudioContext || window.webkitAudioContext)();
        [660, 880].forEach((frequency, i) => {
            const osc = audio.createOscillator();
            const gain = audio.createGain();
            const start = audio.currentTime + i * 0.22;
            osc.type = "sine";
            osc.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(0.15, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
            osc.connect(gain).connect(audio.destination);
            osc.start(start);
            osc.stop(start + 0.55);
        });
    } catch {
        // Sound is optional
    }
}

pomoStart.addEventListener("click", startPomo);
pomoPause.addEventListener("click", pausePomo);
pomoReset.addEventListener("click", () => setPomoMode(pomo.mode));
pomoModeButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (button.dataset.mode !== pomo.mode || pomo.endsAt) setPomoMode(button.dataset.mode);
    });
});

// Pick up where we left off after a refresh
if (pomo.endsAt) {
    if (pomo.endsAt <= Date.now()) {
        finishPomo(false); // it ended while the page was closed
    } else {
        pomoInterval = setInterval(tickPomo, 250);
    }
}
renderPomo();


// =====================================================
// HABIT TRACKER
// A fixed list of daily habits. Click to tick one off.
// Saved: today's date + the ticked habits. When the date
// changes (midnight) the ticks are cleared automatically.
// =====================================================

const HABIT_KEY = "studenthub_habits";
const HABITS = [
    { id: "read", name: "Read for 20 minutes", icon: "M4 5.5A1.5 1.5 0 0 1 5.5 4H19v14H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3" },
    { id: "exercise", name: "Exercise", icon: "M3 12h4l3-8 4 16 3-8h4" },
    { id: "water", name: "Drink 8 glasses of water", icon: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" },
    { id: "revise", name: "Revise today's lectures", icon: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" },
    { id: "sleep", name: "Sleep before midnight", icon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" }
];

const habitList = document.getElementById("habitList");
const habitSummary = document.getElementById("habitSummary");
const habitFill = document.getElementById("habitFill");
const habitBar = document.getElementById("habitBar");

const savedHabits = loadObject(HABIT_KEY);
const habitState = {
    date: typeof savedHabits.date === "string" ? savedHabits.date : todayKey(),
    done: Array.isArray(savedHabits.done) ? savedHabits.done.filter(id => HABITS.some(h => h.id === id)) : []
};

function saveHabits() {
    localStorage.setItem(HABIT_KEY, JSON.stringify(habitState));
}

// New day: clear yesterday's ticks
function rollHabitDay() {
    const today = todayKey();
    if (habitState.date !== today) {
        habitState.date = today;
        habitState.done = [];
        saveHabits();
        return true;
    }
    return false;
}

function renderHabits() {
    habitList.innerHTML = "";

    HABITS.forEach(habit => {
        const isDone = habitState.done.includes(habit.id);
        const li = createElement("li");

        const button = createElement("button",
            "group flex w-full items-center gap-3 rounded-xl border border-line px-3.5 py-3 text-left transition " +
            "hover:border-muted aria-pressed:border-transparent aria-pressed:bg-sage aria-pressed:text-coal");
        button.type = "button";
        button.setAttribute("aria-pressed", String(isDone));

        // Round tick box
        const tick = createElement("span",
            "grid size-6 shrink-0 place-items-center rounded-full border-2 border-line text-transparent transition " +
            "group-aria-pressed:border-coal group-aria-pressed:bg-coal group-aria-pressed:text-sage");
        tick.appendChild(svgIcon("M5 12.5l4.5 4.5L19 7.5", "size-3.5 stroke-[2.6]"));

        const name = createElement("span", "flex-1 font-medium", habit.name);
        const icon = svgIcon(habit.icon, "size-[18px] opacity-50");

        button.append(tick, name, icon);
        button.addEventListener("click", () => toggleHabit(habit.id));

        li.appendChild(button);
        habitList.appendChild(li);
    });

    const count = habitState.done.length;
    const percent = Math.round((count / HABITS.length) * 100);
    habitSummary.textContent = count + " of " + HABITS.length + " done";
    habitFill.style.width = percent + "%";
    habitBar.setAttribute("aria-valuenow", percent);
}

function toggleHabit(id) {
    rollHabitDay();

    if (habitState.done.includes(id)) {
        habitState.done = habitState.done.filter(doneId => doneId !== id);
    } else {
        habitState.done.push(id);
        if (habitState.done.length === HABITS.length) showToast("All habits done today. Nice work!");
    }

    saveHabits();
    renderHabits();

    if (animate) {
        const index = HABITS.findIndex(habit => habit.id === id);
        const tick = habitList.children[index].querySelector("span");
        gsap.fromTo(tick, { scale: 0.6 }, { scale: 1, duration: 0.4, ease: "back.out(2.5)" });
    }
}

document.getElementById("habitReset").addEventListener("click", () => {
    habitState.done = [];
    habitState.date = todayKey();
    saveHabits();
    renderHabits();
    showToast("Habits reset for today");
});

// Check for midnight while the page stays open
function checkHabitDay() {
    if (rollHabitDay()) renderHabits();
}
setInterval(checkHabitDay, 60 * 1000);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkHabitDay();
});

rollHabitDay();
renderHabits();


// =====================================================
// QUICK LINKS
// Save a name + web address as a bookmark card. Cards open
// in a new tab and can be deleted. Saved as a list in
// localStorage, like tasks and notes.
// =====================================================

const LINK_KEY = "studenthub_links";
const LINK_COLORS = ["bg-sky", "bg-butter", "bg-sage", "bg-lilac"];

// Skip anything in storage that isn't a valid saved link
let links = load(LINK_KEY).filter(link => link && typeof link.name === "string" && normalizeUrl(String(link.url)));

const linkForm = document.getElementById("linkForm");
const linkName = document.getElementById("linkName");
const linkUrl = document.getElementById("linkUrl");
const linkError = document.getElementById("linkError");
const linkList = document.getElementById("linkList");

// Turns what the user typed into a safe web address, or null.
// "github.com" becomes "https://github.com/". Only http(s) is allowed,
// so things like "javascript:..." can never be saved as a link.
function normalizeUrl(raw) {
    let value = raw.trim();
    if (!value) return null;

    if (!/^https?:\/\//i.test(value)) {
        if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(value)) return null; // some other scheme
        value = "https://" + value;
    }

    try {
        const url = new URL(value);
        const validHost = url.hostname === "localhost" || url.hostname.includes(".");
        return (url.protocol === "http:" || url.protocol === "https:") && validHost ? url.href : null;
    } catch {
        return null;
    }
}

function showLinkError(message, field) {
    linkError.textContent = message;
    if (animate) gsap.fromTo(field, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
    field.focus();
}

function renderLinks(newLinkId) {
    linkList.innerHTML = "";

    if (links.length === 0) {
        linkList.appendChild(createElement("li", "empty-message mt-0", "No links yet. Save the sites you open every day."));
    }

    links.forEach((link, index) => {
        const li = createElement("li",
            "group flex items-center gap-2 rounded-xl border border-line py-2 pr-2 pl-2.5 transition hover:border-muted");

        const anchor = createElement("a", "flex min-w-0 flex-1 items-center gap-3");
        anchor.href = link.url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";

        const letter = createElement("span",
            "grid size-9 shrink-0 place-items-center rounded-lg font-display text-lg font-semibold text-coal " +
            LINK_COLORS[index % LINK_COLORS.length],
            link.name.charAt(0).toUpperCase());

        const text = createElement("span", "min-w-0 flex-1");
        text.append(
            createElement("span", "block truncate font-medium", link.name),
            createElement("span", "block truncate text-sm text-muted", new URL(link.url).hostname.replace(/^www\./, ""))
        );

        const external = svgIcon("M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
            "size-4 shrink-0 opacity-0 transition group-hover:opacity-50");

        anchor.append(letter, text, external);

        const deleteBtn = createElement("button", "icon-btn");
        deleteBtn.type = "button";
        deleteBtn.setAttribute("aria-label", "Delete link: " + link.name);
        deleteBtn.appendChild(svgIcon("M6 6l12 12M18 6 6 18"));
        deleteBtn.addEventListener("click", () => {
            removeWithAnimation(li, () => {
                const linkIndex = links.findIndex(l => l.id === link.id);
                links = links.filter(l => l.id !== link.id);
                save(LINK_KEY, links);
                renderLinks();
                showToast("Link deleted", {
                    label: "Undo",
                    onClick: () => {
                        restoreAt(links, link, linkIndex);
                        save(LINK_KEY, links);
                        renderLinks(link.id);
                    }
                });
            });
        });

        li.append(anchor, deleteBtn);
        linkList.appendChild(li);

        if (animate && link.id === newLinkId) {
            gsap.from(li, { y: -10, opacity: 0, duration: 0.4, ease: "power2.out" });
        }
    });
}

linkForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = linkName.value.trim();
    const url = normalizeUrl(linkUrl.value);

    if (!name) return showLinkError("Give the link a name.", linkName);
    if (!url) return showLinkError("That doesn't look like a web address, e.g. github.com", linkUrl);

    const link = { id: newId(), name, url };
    links.unshift(link);
    save(LINK_KEY, links);

    linkForm.reset();
    linkError.textContent = "";
    renderLinks(link.id);
    showToast("Link saved");
});

// Clear the error as soon as the user starts fixing it
[linkName, linkUrl].forEach(field => field.addEventListener("input", () => { linkError.textContent = ""; }));

renderLinks();


// =====================================================
// 5. GSAP ANIMATIONS
// =====================================================

const counters = document.querySelectorAll(".counter");

function showFinalCounters() {
    counters.forEach(counter => {
        counter.textContent = counter.dataset.target + counter.dataset.suffix;
    });
}

if (!animate || !window.ScrollTrigger) {
    showFinalCounters();
} else {
    document.documentElement.classList.add("gsap-ready");

    // ---------- Hero intro (short and calm) ----------
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

    intro
        .from(".navbar", { y: -30, opacity: 0, duration: 0.6 })
        .from(".badge", { y: 12, opacity: 0, duration: 0.5 }, "-=0.3")
        .from(".hero-title .line", { y: 24, opacity: 0, duration: 0.7, stagger: 0.1 }, "-=0.3")
        .from(".hero-text", { y: 16, opacity: 0, duration: 0.6 }, "-=0.4")
        .from(".hero-buttons > *", { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.4")
        .from(".dashboard-preview", { y: 30, opacity: 0, duration: 0.8 }, "-=0.7")
        .from(".mini-fill", { width: 0, duration: 0.9, stagger: 0.08, ease: "power2.out" }, "-=0.3")
        .from(".margin-note", { opacity: 0, x: -10, duration: 0.6 }, "-=0.4");

    // Hand-drawn underline draws itself in, like a pen stroke
    const underline = document.querySelector(".underline path");
    if (underline) {
        const length = underline.getTotalLength();
        gsap.fromTo(underline,
            { strokeDasharray: length, strokeDashoffset: length },
            { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", delay: 0.9 });
    }

    // Other doodles draw in when they scroll into view
    document.querySelectorAll(".draw path").forEach(path => {
        const length = path.getTotalLength();
        gsap.fromTo(path,
            { strokeDasharray: length, strokeDashoffset: length },
            {
                strokeDashoffset: 0, duration: 1, ease: "power2.inOut", delay: 0.2,
                scrollTrigger: { trigger: path.closest("svg"), start: "top 85%" }
            });
    });

    // ---------- Section headings ----------
    gsap.utils.toArray(".eyebrow, .section-title, .dashboard-subtitle, .about-text, .cta p").forEach(element => {
        gsap.from(element, {
            y: 20, opacity: 0, duration: 0.7, ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 90%" }
        });
    });

    // ---------- Staggered groups ----------
    // Hide first, then fade each batch up as it scrolls into view
    function revealGroup(selector) {
        gsap.set(selector, { y: 24, opacity: 0 });

        ScrollTrigger.batch(selector, {
            start: "top 92%",
            once: true,
            onEnter: batch => gsap.to(batch, {
                y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power2.out", overwrite: true
            })
        });
    }

    revealGroup(".feature-card");
    revealGroup(".testimonial");
    revealGroup(".stats-card");
    revealGroup(".panel");
    revealGroup(".stat-card");
    revealGroup(".footer-column");

    gsap.from(".progress-wrap", {
        y: 20, opacity: 0, duration: 0.6, ease: "power2.out",
        scrollTrigger: { trigger: ".progress-wrap", start: "top 92%" }
    });

    // ---------- Counters ----------
    counters.forEach(counter => {
        const target = Number(counter.dataset.target);
        const suffix = counter.dataset.suffix;
        const state = { value: 0 };

        gsap.to(state, {
            value: target,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: counter, start: "top 90%", once: true },
            onUpdate: () => { counter.textContent = Math.round(state.value) + suffix; }
        });
    });

    // Layout shifts (fonts, images) can move trigger points
    window.addEventListener("load", () => ScrollTrigger.refresh());
}

console.log(
    "%cStudentHub loaded",
    "color:#E2573B; font-size:14px;"
);
