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
* **Week 2** – an interactive Student Dashboard (task manager + sticky notes) whose data persists in the browser using `localStorage`.

---

## ✨ Features

### 🎯 Modern Landing Page

* Calm "paper notebook" look: warm ruled paper, ink text and soft stationery colours
* Serif headings (Fraunces) with clean body text (DM Sans)
* Hand-drawn touches: pen underline, circled words, doodles and margin notes
* Index cards and sticky notes held down with "tape"

### 📱 Fully Responsive Design

* Desktop optimized layout
* Tablet responsive design
* Mobile-friendly experience
* Flexible Grid and Flexbox layouts

### 🗂️ Interactive Student Dashboard (Week 2)

* **Task Manager** – add tasks (button or Enter key), tick them off, delete them
* **Sticky Notes** – create, edit and delete notes
* **Live stats** – total tasks, completed tasks and note count update instantly
* **Progress bar** – shows the share of tasks completed
* **Task filters** – All / Active / Done
* **Today line** – today's date with a time-of-day greeting
* **Persistent data** – tasks and notes are saved in `localStorage`, so they survive page refreshes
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
* Pure HTML, CSS, and JavaScript
* No frameworks; only the small GSAP library for animations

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

* Stats cards (tasks, completed, notes)
* Task Manager
* Sticky Notes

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
* CSS3
* JavaScript (ES6)
* GSAP + ScrollTrigger (animations)

### Design Techniques

* Flexbox
* CSS Grid
* Responsive Design
* CSS custom properties (light / dark themes)
* Inline SVG doodles
* CSS + GSAP animations

### Deployment

* Git
* GitHub
* GitHub Pages

---

## 📂 Project Structure

```plaintext
studenthub_SarahSharma/

│
├── index.html   # Page structure (landing page + dashboard)
├── style.css    # Layout, responsive rules and dark mode
├── script.js    # Theme toggle, animations, task manager, sticky notes
├── screenshots/ # Images used in this README
├── .gitignore
└── README.md
```

---

## ▶️ Run Locally

No build step needed: clone the repo and open `index.html` in a browser.

```bash
git clone https://github.com/s4rah-101/studenthub_SarahSharma.git
```

---

## 🎨 Design Decisions

### Why a Notebook Style?

Students already live in notebooks, so the design borrows from them: ruled paper, a red margin line, sticky notes and pen marks. Soft colours keep it calm to use every day, and the small hand-drawn details keep it fun without getting in the way.

### Why CSS Grid and Flexbox?

CSS Grid is used for structured layouts such as feature cards and statistics sections, while Flexbox provides flexibility for navigation and responsive alignment.

### Why Dark Mode?

Dark mode improves accessibility, reduces eye strain, and enhances the overall user experience.

### Why Animated Counters?

Interactive elements help engage users and create a more dynamic browsing experience.

### Why localStorage?

The dashboard needs to remember tasks and notes without a backend yet. `localStorage` keeps the data in the browser across refreshes; in Week 4 it will be replaced by a Node.js + MongoDB API.

---

## 📸 Screenshots

### Home
![Home page hero](screenshots/hero.png)

### Student Dashboard
![Dashboard with stats and progress](screenshots/dashboard.png)
![Task manager and sticky notes](screenshots/dashboard-panels.png)

### Features
![Features and stats](screenshots/features.png)

### Reviews
![Student reviews](screenshots/reviews.png)

### Dark Mode
![Home page in dark mode](screenshots/dark.png)
![Dashboard in dark mode](screenshots/dark-dashboard.png)

### Mobile
<img src="screenshots/mobile.png" alt="Home page on a phone" width="320">

---
## 📈 Learning Outcomes

Through this project, I learned:

* Semantic HTML structure
* Responsive web design principles
* CSS Flexbox and Grid layouts
* JavaScript DOM manipulation
* Persisting data with `localStorage`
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
