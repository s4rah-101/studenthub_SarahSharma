// =====================================================
// StudentHub - script.js
// Sections:
//   1. Helpers (storage, elements, toasts)
//   2. Theme toggle
//   3. Mobile menu + navbar
//   4. Dashboard: tasks, notes, stats, progress
//   5. GSAP animations (only if GSAP loaded)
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

function showToast(message) {
    const toast = createElement("div", "flex items-center gap-2.5 rounded-xl bg-ink px-[18px] py-3 text-[.95rem] text-paper shadow-soft");
    toast.append(createElement("span", "size-[7px] rounded-full bg-accent"), createElement("span", "", message));
    toastContainer.appendChild(toast);

    // Keep at most 3 toasts on screen
    while (toastContainer.children.length > 3) {
        toastContainer.firstElementChild.remove();
    }

    if (animate) {
        gsap.timeline({ onComplete: () => toast.remove() })
            .from(toast, { y: 16, opacity: 0, duration: 0.35, ease: "power2.out" })
            .to(toast, { y: 8, opacity: 0, duration: 0.3, ease: "power2.in" }, "+=2.2");
    } else {
        setTimeout(() => toast.remove(), 2600);
    }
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
    noteCount: document.getElementById("noteCount")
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
            "task-item flex items-center justify-between gap-2.5 overflow-hidden border-b border-dashed border-line px-1 py-3" +
            (task.completed ? " is-done" : ""));
        const label = createElement("label", "flex cursor-pointer items-center gap-3 [overflow-wrap:anywhere]");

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

        const deleteBtn = createElement("button", "icon-btn");
        deleteBtn.appendChild(svgIcon("M6 6l12 12M18 6 6 18"));
        deleteBtn.type = "button";
        deleteBtn.setAttribute("aria-label", "Delete task: " + task.text);
        deleteBtn.addEventListener("click", () => {
            removeWithAnimation(li, () => {
                tasks = tasks.filter(t => t.id !== task.id);
                save("studenthub_tasks", tasks);
                renderTasks();
                showToast("Task deleted");
            });
        });

        label.append(checkbox, text);
        li.append(label, deleteBtn);
        taskList.appendChild(li);

        if (animate && task.id === newTaskId) {
            gsap.from(li, { y: -10, opacity: 0, duration: 0.4, ease: "power2.out" });
        }
    });

    updateStats();
}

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
            "absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-md text-coal/45 transition hover:bg-white/60 hover:text-coal");
        deleteBtn.type = "button";
        deleteBtn.setAttribute("aria-label", "Delete note: " + note.title);
        deleteBtn.appendChild(svgIcon("M6 6l12 12M18 6 6 18", "size-3.5"));
        deleteBtn.addEventListener("click", event => {
            event.stopPropagation(); // don't also open the note for editing

            const finish = () => {
                notes = notes.filter(n => n.id !== note.id);
                if (editingId === note.id) resetNoteForm();
                save("studenthub_notes", notes);
                renderNotes();
                showToast("Note deleted");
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
            createElement("span", "mt-2 block text-[.75rem] opacity-0 transition group-hover:opacity-60 group-focus-visible:opacity-60",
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
    line.appendChild(createElement("strong", "font-medium text-accent", greeting));
}

showToday();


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
