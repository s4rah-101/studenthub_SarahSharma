

// DARK MODE TOGGLE

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){
        themeToggle.textContent = "☀️";
    }else{
        themeToggle.textContent = "🌙";
    }

});


// SCROLL REVEAL ANIMATION


const revealElements = document.querySelectorAll(".reveal");

function revealOnScroll() {

    revealElements.forEach(element => {

        const windowHeight = window.innerHeight;

        const elementTop =
            element.getBoundingClientRect().top;

        const revealPoint = 120;

        if(elementTop < windowHeight - revealPoint){

            element.classList.add("active");

        }

    });

}

window.addEventListener("scroll", revealOnScroll);

revealOnScroll();


// ANIMATED COUNTERS


const counters = document.querySelectorAll(".counter");

let counterStarted = false;

function startCounters() {

    if(counterStarted) return;

    const statsSection =
        document.querySelector(".stats");

    const sectionTop =
        statsSection.getBoundingClientRect().top;

    if(sectionTop < window.innerHeight - 100){

        counterStarted = true;

        counters.forEach(counter => {

            const target =
                parseInt(counter.getAttribute("data-target"));

            let current = 0;

            const increment =
                target / 100;

            const updateCounter = () => {

                if(current < target){

                    current += increment;

                    counter.innerText =
                        Math.ceil(current);

                    requestAnimationFrame(updateCounter);

                }else{

                    if(target === 100){

                        counter.innerText = "100%";

                    }else if(target === 24){

                        counter.innerText = "24+";

                    }else{

                        counter.innerText =
                            target + "+";

                    }

                }

            };

            updateCounter();

        });

    }

}

window.addEventListener("scroll", startCounters);

startCounters();



// SMOOTH NAVBAR SHADOW


const navbar =
    document.querySelector(".navbar");

window.addEventListener("scroll", () => {

    if(window.scrollY > 50){

        navbar.style.boxShadow =
            "0 12px 40px rgba(0,0,0,0.15)";

    }else{

        navbar.style.boxShadow =
            "0 10px 30px rgba(0,0,0,0.08)";

    }

});



// ACTIVE NAV LINK HIGHLIGHT


const sections =
    document.querySelectorAll("section");

const navLinks =
    document.querySelectorAll(".nav-links a");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const sectionTop =
            section.offsetTop - 150;

        const sectionHeight =
            section.clientHeight;

        if(window.scrollY >= sectionTop){

            current =
                section.getAttribute("id");
        }

    });

    navLinks.forEach(link => {

        link.classList.remove("active-link");

        if(
            link.getAttribute("href")
            .includes(current)
        ){

            link.classList.add("active-link");
        }

    });

});



// BUTTON RIPPLE EFFECT


const buttons =
    document.querySelectorAll(
        ".primary-btn, .nav-btn"
    );

buttons.forEach(button => {

    button.addEventListener("mouseenter", () => {

        button.style.transform =
            "translateY(-4px) scale(1.03)";

    });

    button.addEventListener("mouseleave", () => {

        button.style.transform =
            "translateY(0) scale(1)";

    });

});



// CONSOLE MESSAGE


console.log(
    "%c🎓 StudentHub Loaded Successfully!",
    "color:#4f46e5; font-size:16px; font-weight:bold;"
);







// ===============================
// TASK MANAGER
// ===============================

let tasks = JSON.parse(localStorage.getItem("studenthub_tasks")) || [];

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

function saveTasks() {
    localStorage.setItem("studenthub_tasks", JSON.stringify(tasks));
}

function updateStats() {

    document.getElementById("taskCount").textContent = tasks.length;

    document.getElementById("completedCount").textContent =
        tasks.filter(task => task.completed).length;

    document.getElementById("noteCount").textContent = notes.length;
}

function renderTasks() {

    taskList.innerHTML = "";

    if (tasks.length === 0) {

        taskList.innerHTML =
            `<p class="empty-message">No tasks yet.</p>`;

        updateStats();
        return;
    }

    tasks.forEach(task => {

        const li = document.createElement("li");

        li.className = "task-item";

        li.innerHTML = `
        <label>

        <input type="checkbox"
        ${task.completed ? "checked" : ""}>

        <span class="${task.completed ? "completed" : ""}">
        ${task.text}
        </span>

        </label>

        <button class="delete-btn">
        🗑
        </button>
        `;

        const checkbox = li.querySelector("input");

        checkbox.addEventListener("change", () => {

            task.completed = checkbox.checked;

            saveTasks();

            renderTasks();

        });

        li.querySelector(".delete-btn").addEventListener("click", () => {

            tasks = tasks.filter(t => t.id !== task.id);

            saveTasks();

            renderTasks();

        });

        taskList.appendChild(li);

    });

    updateStats();

}

addTaskBtn.addEventListener("click", () => {

    const text = taskInput.value.trim();

    if (!text) return;

    tasks.push({

        id: Date.now(),

        text,

        completed: false

    });

    taskInput.value = "";

    saveTasks();

    renderTasks();

});



// ===============================
// STICKY NOTES
// ===============================

let notes = JSON.parse(localStorage.getItem("studenthub_notes")) || [];

const noteTitle = document.getElementById("noteTitle");

const noteBody = document.getElementById("noteBody");

const addNoteBtn = document.getElementById("addNoteBtn");

const notesContainer = document.getElementById("notesContainer");

let editingId = null;

function saveNotes() {

    localStorage.setItem("studenthub_notes", JSON.stringify(notes));

}

function renderNotes() {

    notesContainer.innerHTML = "";

    if (notes.length === 0) {

        notesContainer.innerHTML =
        `<p class="empty-message">No notes yet.</p>`;

        updateStats();

        return;

    }

    notes.forEach(note => {

        const card = document.createElement("div");

        card.className = "note-card";

        card.innerHTML = `

        <h3>${note.title}</h3>

        <p>${note.body}</p>

        <div class="note-buttons">

        <button class="edit-btn">

        Edit

        </button>

        <button class="delete-btn">

        Delete

        </button>

        </div>

        `;

        card.querySelector(".edit-btn").addEventListener("click", () => {

            noteTitle.value = note.title;

            noteBody.value = note.body;

            editingId = note.id;

            addNoteBtn.textContent = "Update Note";

        });

        card.querySelector(".delete-btn").addEventListener("click", () => {

            notes = notes.filter(n => n.id !== note.id);

            saveNotes();

            renderNotes();

        });

        notesContainer.appendChild(card);

    });

    updateStats();

}

addNoteBtn.addEventListener("click", () => {

    const title = noteTitle.value.trim();

    const body = noteBody.value.trim();

    if (!title || !body) return;

    if (editingId) {

        const note = notes.find(n => n.id === editingId);

        note.title = title;

        note.body = body;

        editingId = null;

        addNoteBtn.textContent = "Create Note";

    }

    else {

        notes.push({

            id: Date.now(),

            title,

            body

        });

    }

    noteTitle.value = "";

    noteBody.value = "";

    saveNotes();

    renderNotes();

});



// ===============================
// INITIAL LOAD
// ===============================

renderTasks();

renderNotes();

updateStats();




// ===============================
// DARK MODE
// ===============================

const darkModeToggle = document.getElementById("darkModeToggle");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

darkModeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }

});

