# 🎓 StudentHub

A modern, responsive student productivity platform built as part of a 6-week Full Stack Development Bootcamp.

StudentHub serves as a student's personal academic command center, helping users organize assignments, schedules, goals, and productivity tools in one centralized platform. This project begins as a landing page in Week 1 and will gradually evolve into a complete full-stack web application with authentication, backend APIs, database integration, cloud deployment, Dockerization, and CI/CD pipelines.

---

## 🌐 Live Demo

GitHub Pages Deployment:

```
https://s4rah-101.github.io/studenthub_SarahSharma/
```

---

## 📌 Project Overview

StudentHub is designed to simplify student life by providing a unified platform for managing academic and personal productivity.

* **Week 1** – a visually appealing, fully responsive landing page that introduces StudentHub and its core features.
* **Week 2** – an interactive Student Dashboard with five components (Task Manager, Sticky Notes, Pomodoro Timer, Habit Tracker, Quick Links) whose data persists in the browser using `localStorage`, and the whole UI styled with Tailwind CSS.

---

## ✨ Features

### 🎯 Modern Landing Page

* Calm "paper notebook" look: warm ruled paper, ink text and soft stationery colours
* Serif headings (Newsreader), clean body text (Figtree) and handwritten notes (Caveat)
* Hand-drawn touches: pen underline, circled words, doodles and margin notes
* Index cards and sticky notes held down with "tape"

### 📱 Fully Responsive Design

* Desktop optimized layout
* Tablet responsive design
* Mobile-friendly experience
* Flexible Grid and Flexbox layouts

### 🗂️ Interactive Student Dashboard (Week 2)

Five working components, all saved in `localStorage`:

| Component | What it does |
|-----------|--------------|
| **Task Manager** | Add a task (button or Enter), tick it off with a checkbox, delete it. Filter by All / Active / Done. |
| **Sticky Notes** | Create notes with a title and body, shown as colourful cards. Click a card to edit it; the × deletes it. |
| **Pomodoro Timer** | 25 minute focus / 5 minute break timer with Start, Pause and Reset and a progress ring. Counts today's sessions, and a running timer keeps going after a refresh. |
| **Habit Tracker** | A fixed list of daily habits (Read, Exercise, Drink water…). Click to tick one off; ticks clear at midnight or with Reset. |
| **Quick Links** | Save a name and web address as a bookmark card that opens in a new tab. Addresses are checked before saving. |

Also on the dashboard:

* **Live stats** – total tasks, completed tasks, notes and focus sessions
* **Progress bar** – shows the share of tasks completed
* **Today line** – today's date with a time-of-day greeting
* **Jump links** – go straight to Tasks, Notes, Timer, Habits or Links
* **Undo** – deleting a task, note or link shows an Undo button for a few seconds
* **Quick edits** – edit a task with the pencil button, clear all completed tasks at once
* **Shortcuts** – Enter adds a task, Ctrl + Enter saves a note, Esc cancels editing
* User input is rendered with `textContent` (never `innerHTML`) so typed HTML can't break the page

### 🌙 Dark Mode Support

* One-click theme toggle that styles the whole page, dashboard included
* Your theme choice is remembered between visits
* Improved accessibility and reduced eye strain

### 📊 Interactive Statistics

* Animated counter effects
* Dynamic number transitions
* Engaging user interface

### ✨ Subtle Animations (GSAP)

* Gentle fade-up reveals as you scroll
* Doodles that draw themselves in like a pen stroke
* Respects the "reduce motion" accessibility setting

### 💬 Testimonials Section

* Student reviews and feedback
* Social proof design pattern

### 🚀 Performance Focused

* Lightweight implementation
* Plain HTML and JavaScript, no build step
* Tailwind CSS and GSAP load from a CDN

---

## 🖥️ Website Sections

### Navigation Bar

* Logo
* Home
* Dashboard
* Features
* About
* Reviews
* Theme Toggle
* Call-to-Action Button

### Hero Section

* Headline
* Product Description
* Call-to-Action Buttons
* Dashboard Preview

### Student Dashboard

* Stats cards (tasks, completed, notes, focus sessions)
* Task Manager
* Sticky Notes
* Pomodoro Timer
* Habit Tracker
* Quick Links

### Features Section

* Assignment Tracker
* Smart Scheduling
* Goal Management

### Statistics Section

* Animated Counters
* Productivity Metrics

### Testimonials Section

* Student Reviews

### About Section

* Platform Overview
* Mission Statement

### Call-To-Action Section

* User Engagement Area

### Footer

* Navigation Links
* Resources
* Company Information

---

## 🛠️ Technologies Used

### Frontend

* HTML5
* Tailwind CSS v4 (CDN)
* CSS3 (theme variables and decorative extras)
* JavaScript (ES6)
* GSAP + ScrollTrigger (animations)

### Design Techniques

* Tailwind utility classes for layout, spacing, typography and colour
* Reusable Tailwind components with `@apply` (buttons, fields, panels)
* Tailwind theme tokens mapped to CSS variables, so dark mode switches every colour at once
* Flexbox and CSS Grid via Tailwind (`flex`, `grid`, `lg:grid-cols-3`…)
* Responsive breakpoints (`sm:`, `md:`, `lg:`)
* Inline SVG icons and doodles
* GSAP animations

### Deployment

* Git
* GitHub
* GitHub Pages

---

## 📂 Project Structure

```plaintext
studenthub_SarahSharma/

│
├── index.html   # Page structure + Tailwind classes and theme config
├── style.css    # Theme colour variables and decorative extras (tape, doodles)
├── script.js    # Theme toggle, animations and all five dashboard components
├── screenshots/ # Images used in this README
├── .gitignore
└── README.md
```

---

## ▶️ Run Locally

No build step needed. Clone the repo and open `index.html` in a browser (Tailwind and GSAP load from a CDN, so you need an internet connection).

```bash
git clone https://github.com/s4rah-101/studenthub_SarahSharma.git
```

Or serve it locally:

```bash
python -m http.server 5500
```

then open http://localhost:5500.

---

## 🎨 Design Decisions

### Why a Notebook Style?

Students already live in notebooks, so the design borrows from them: ruled paper, a red margin line, sticky notes and pen marks. Soft colours keep it calm to use every day, and the small hand-drawn details keep it fun without getting in the way.

### Why Tailwind CSS?

Tailwind keeps spacing, type sizes and colours consistent because every value comes from the same scale. The colours are defined once as theme tokens that point at CSS variables, so switching to dark mode changes the whole page without writing separate dark styles. Pieces used many times (buttons, inputs, panels) are bundled into small classes with `@apply`.

### Why CSS Grid and Flexbox?

The dashboard uses Tailwind's grid utilities: one column on phones, two columns for Task Manager and Sticky Notes, and three columns for the focus tools on large screens (`lg:grid-cols-3`). Flexbox handles rows such as the navigation, forms and list items.

### Why Dark Mode?

Dark mode improves accessibility, reduces eye strain, and enhances the overall user experience.

### Why Animated Counters?

Interactive elements help engage users and create a more dynamic browsing experience.

### Why localStorage?

The dashboard needs to remember its data without a backend yet. `localStorage` keeps it in the browser across refreshes; in Week 4 it will be replaced by a Node.js + MongoDB API. Data is written with `JSON.stringify()`, read with `JSON.parse()` on page load, and deleting an item removes it from storage too.

| Key | What's stored |
|-----|---------------|
| `studenthub_tasks` | List of tasks: text and done state |
| `studenthub_notes` | List of notes: title and body |
| `studenthub_pomodoro` | Today's session count, timer mode, time left |
| `studenthub_habits` | Today's date and the habits ticked off |
| `studenthub_links` | List of saved links: name and address |
| `studenthub_theme` | Light or dark mode |

---

## 📸 Screenshots

### Home
![Home page hero](screenshots/hero.png)

### Student Dashboard
![Dashboard with stats and progress](screenshots/dashboard.png)
![Task manager and sticky notes](screenshots/dashboard-panels.png)
![Pomodoro timer, habit tracker and quick links](screenshots/focus-tools.png)

### Features
![Features and stats](screenshots/features.png)

### Reviews
![Student reviews](screenshots/reviews.png)

### Dark Mode
![Home page in dark mode](screenshots/dark.png)
![Dashboard in dark mode](screenshots/dark-dashboard.png)
![Focus tools in dark mode](screenshots/dark-focus-tools.png)

### Mobile
<img src="screenshots/mobile.png" alt="Home page on a phone" width="320"> <img src="screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="320">

---
## 📈 Learning Outcomes

Through this project, I learned:

* Semantic HTML structure
* Responsive web design principles
* CSS Flexbox and Grid layouts
* JavaScript DOM manipulation
* Persisting data with `localStorage` and resetting it daily
* Styling with Tailwind CSS utilities and theme tokens
* Building timers with timestamps so they stay accurate
* Validating user input such as web addresses
* Git and GitHub workflows
* GitHub Pages deployment
* Modern UI/UX design practices

---

## 👩‍💻 Author

**Sarah Sharma**

B.Tech Student

GitHub:
https://github.com/s4rah-101

---

## 📜 License

This project was created for educational and learning purposes as part of a Full Stack Development Bootcamp.

© 2026 Sarah Sharma. All Rights Reserved.
