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

function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Small pop-up message in the corner
const toastContainer = document.getElementById("toastContainer");

function showToast(message, icon = "✨") {
    const toast = createElement("div", "toast");
    toast.append(createElement("span", "toast-icon", icon), createElement("span", "", message));
    toastContainer.appendChild(toast);

    // Keep at most 3 toasts on screen
    while (toastContainer.children.length > 3) {
        toastContainer.firstElementChild.remove();
    }

    if (animate) {
        gsap.timeline({ onComplete: () => toast.remove() })
            .from(toast, { x: 80, opacity: 0, duration: 0.45, ease: "back.out(1.7)" })
            .to(toast, { x: 80, opacity: 0, duration: 0.35, ease: "power2.in" }, "+=2.2");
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
    themeIcon.textContent = isDark ? "☀️" : "🌙";
}

applyTheme(localStorage.getItem("studenthub_theme"));

themeToggle.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem("studenthub_theme", next);

    if (animate) {
        gsap.timeline()
            .to(themeIcon, { rotate: 180, scale: 0, duration: 0.25, ease: "power2.in" })
            .add(() => applyTheme(next))
            .fromTo(themeIcon, { rotate: -180, scale: 0 }, { rotate: 0, scale: 1, duration: 0.4, ease: "back.out(2)" });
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
        gsap.fromTo(element, { scale: 1.4, color: "#06b6d4" },
            { scale: 1, color: "", duration: 0.5, ease: "back.out(2)", clearProps: "color" });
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
        const li = createElement("li", "task-item" + (task.completed ? " is-done" : ""));
        const label = createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            save("studenthub_tasks", tasks);

            if (task.completed) showToast("Nice! Task completed", "🎉");

            if (animate) {
                gsap.fromTo(li, { scale: 0.96 }, { scale: 1, duration: 0.4, ease: "back.out(3)" });
            }

            renderTasksAfter(li);
        });

        const text = createElement("span", "task-text", task.text);

        const deleteBtn = createElement("button", "delete-btn icon-btn", "✕");
        deleteBtn.type = "button";
        deleteBtn.setAttribute("aria-label", "Delete task: " + task.text);
        deleteBtn.addEventListener("click", () => {
            removeWithAnimation(li, () => {
                tasks = tasks.filter(t => t.id !== task.id);
                save("studenthub_tasks", tasks);
                renderTasks();
                showToast("Task deleted", "🗑️");
            });
        });

        label.append(checkbox, text);
        li.append(label, deleteBtn);
        taskList.appendChild(li);

        if (animate && task.id === newTaskId) {
            gsap.from(li, { y: -20, opacity: 0, scale: 0.9, duration: 0.5, ease: "back.out(1.8)" });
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
    showToast("Task added", "📌");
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

function renderNotes(newNoteId) {
    notesContainer.innerHTML = "";

    if (notes.length === 0) {
        notesContainer.appendChild(createElement("p", "empty-message", "No notes yet."));
    }

    notes.forEach((note, index) => {
        const card = createElement("div", "note-card note-color-" + (index % 4));
        const buttons = createElement("div", "note-buttons");

        const editBtn = createElement("button", "edit-btn", "Edit");
        editBtn.type = "button";
        editBtn.addEventListener("click", () => startEditing(note));

        const deleteBtn = createElement("button", "delete-btn", "Delete");
        deleteBtn.type = "button";
        deleteBtn.addEventListener("click", () => {
            const finish = () => {
                notes = notes.filter(n => n.id !== note.id);
                if (editingId === note.id) resetNoteForm();
                save("studenthub_notes", notes);
                renderNotes();
                showToast("Note deleted", "🗑️");
            };

            if (animate) {
                gsap.to(card, { scale: 0.8, rotate: -4, opacity: 0, duration: 0.35, ease: "power2.in", onComplete: finish });
            } else {
                finish();
            }
        });

        buttons.append(editBtn, deleteBtn);
        card.append(
            createElement("h3", "", note.title),
            createElement("p", "", note.body),
            buttons
        );
        notesContainer.appendChild(card);

        if (animate && note.id === newNoteId) {
            gsap.from(card, { scale: 0.6, rotate: 6, opacity: 0, duration: 0.6, ease: "back.out(1.7)" });
        }
    });

    updateStats();
}

function startEditing(note) {
    noteTitle.value = note.title;
    noteBody.value = note.body;
    editingId = note.id;
    addNoteBtn.textContent = "Update Note";
    cancelEditBtn.hidden = false;
    noteTitle.focus();
}

function resetNoteForm() {
    editingId = null;
    noteForm.reset();
    addNoteBtn.textContent = "Create Note";
    cancelEditBtn.hidden = true;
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
        showToast("Note updated", "✏️");
    } else {
        const note = { id: newId(), title, body };
        notes.unshift(note);
        animateId = note.id;
        showToast("Note created", "🗒️");
    }

    resetNoteForm();
    save("studenthub_notes", notes);
    renderNotes(animateId);
});

renderTasks();
renderNotes();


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

    // ---------- Hero intro ----------
    const intro = gsap.timeline({ defaults: { ease: "power4.out" } });

    intro
        .from(".navbar", { y: -100, opacity: 0, duration: 0.9 })
        .from(".badge", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
        .from(".hero-title .line", { yPercent: 110, opacity: 0, duration: 1, stagger: 0.12 }, "-=0.3")
        .from(".hero-text", { y: 30, opacity: 0, duration: 0.8 }, "-=0.6")
        .from(".hero-buttons > *", { y: 30, opacity: 0, duration: 0.6, stagger: 0.1 }, "-=0.5")
        .from(".dashboard-preview", { x: 80, rotateY: -25, opacity: 0, duration: 1.2 }, "-=1")
        .from(".dashboard-preview .card", { scale: 0.7, opacity: 0, duration: 0.6, stagger: 0.1, ease: "back.out(1.7)" }, "-=0.8")
        .from(".mini-bar span", { width: 0, duration: 1, stagger: 0.1, ease: "power2.out" }, "-=0.4")
        .from(".scroll-hint", { opacity: 0, y: -10, duration: 0.6 }, "-=0.5");

    // Gentle floating of the preview cards
    gsap.utils.toArray(".dashboard-preview .card").forEach((card, i) => {
        gsap.to(card, {
            y: i % 2 ? 8 : -8,
            duration: 2.4 + i * 0.3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: 1.8
        });
    });

    // Drifting background blobs
    gsap.to(".blob1", { x: 120, y: 80, duration: 14, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(".blob2", { x: -100, y: -120, duration: 16, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(".blob3", { x: 80, y: -60, scale: 1.2, duration: 12, repeat: -1, yoyo: true, ease: "sine.inOut" });

    // ---------- Scroll progress bar ----------
    gsap.to(".scroll-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 }
    });

    // ---------- Hero parallax while scrolling away ----------
    gsap.to(".hero-content", {
        y: -80, opacity: 0.2, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    gsap.to(".dashboard-preview", {
        y: -140, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    // ---------- Section headings ----------
    gsap.utils.toArray(".eyebrow, .section-title, .dashboard-subtitle, .about-text, .cta p").forEach(element => {
        gsap.from(element, {
            y: 40, opacity: 0, duration: 0.9, ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 88%" }
        });
    });

    // ---------- Staggered groups ----------
    // Hide first, then animate each batch in as it scrolls into view
    function revealGroup(selector, from = {}) {
        gsap.set(selector, { y: 60, opacity: 0, ...from });

        ScrollTrigger.batch(selector, {
            start: "top 90%",
            once: true,
            onEnter: batch => gsap.to(batch, {
                y: 0, opacity: 1, rotate: 0, scale: 1,
                duration: 0.8, stagger: 0.12, ease: "power3.out", overwrite: true
            })
        });
    }

    revealGroup(".feature-card");
    revealGroup(".testimonial", { rotate: 2 });
    revealGroup(".stats-card", { scale: 0.9 });
    revealGroup(".panel", { y: 80 });
    revealGroup(".stat-card", { y: 40 });
    revealGroup(".footer-column", { y: 30 });

    gsap.from(".progress-wrap", {
        scaleX: 0.6, opacity: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: ".progress-wrap", start: "top 90%" }
    });

    gsap.from(".cta .primary-btn", {
        scale: 0.6, opacity: 0, duration: 0.8, ease: "elastic.out(1, 0.5)",
        scrollTrigger: { trigger: ".cta", start: "top 75%" }
    });

    // ---------- Counters ----------
    counters.forEach(counter => {
        const target = Number(counter.dataset.target);
        const suffix = counter.dataset.suffix;
        const state = { value: 0 };

        gsap.to(state, {
            value: target,
            duration: 2,
            ease: "power2.out",
            scrollTrigger: { trigger: counter, start: "top 90%", once: true },
            onUpdate: () => { counter.textContent = Math.round(state.value) + suffix; }
        });
    });

    // ---------- Pointer effects (desktop only) ----------
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (finePointer) {
        // 3D tilt on cards
        document.querySelectorAll(".tilt").forEach(card => {
            card.addEventListener("pointermove", event => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;

                gsap.to(card, {
                    rotateY: x * 12, rotateX: -y * 12, transformPerspective: 900,
                    duration: 0.4, ease: "power2.out"
                });
            });

            card.addEventListener("pointerleave", () => {
                gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" });
            });
        });

        // Magnetic buttons follow the cursor slightly
        document.querySelectorAll(".magnetic").forEach(button => {
            button.addEventListener("pointermove", event => {
                const rect = button.getBoundingClientRect();
                gsap.to(button, {
                    x: (event.clientX - rect.left - rect.width / 2) * 0.3,
                    y: (event.clientY - rect.top - rect.height / 2) * 0.4,
                    duration: 0.3, ease: "power2.out"
                });
            });

            button.addEventListener("pointerleave", () => {
                gsap.to(button, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
            });
        });

        // Soft glow that follows the cursor
        const glow = document.querySelector(".cursor-glow");
        const moveX = gsap.quickTo(glow, "x", { duration: 0.6, ease: "power3" });
        const moveY = gsap.quickTo(glow, "y", { duration: 0.6, ease: "power3" });

        window.addEventListener("pointermove", event => {
            glow.classList.add("on");
            moveX(event.clientX);
            moveY(event.clientY);
        });
    }

    // Layout shifts (fonts, images) can move trigger points
    window.addEventListener("load", () => ScrollTrigger.refresh());
}

console.log(
    "%c🎓 StudentHub Loaded Successfully!",
    "color:#4f46e5; font-size:16px; font-weight:bold;"
);
