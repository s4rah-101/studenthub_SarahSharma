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

* Professional SaaS-inspired UI
* Clean and minimal design
* Glassmorphism navigation bar
* Gradient backgrounds and modern styling

### 📱 Fully Responsive Design

* Desktop optimized layout
* Tablet responsive design
* Mobile-friendly experience
* Flexible Grid and Flexbox layouts

### 🗂️ Interactive Student Dashboard (Week 2)

* **Task Manager** – add tasks (button or Enter key), tick them off, delete them
* **Sticky Notes** – create, edit and delete notes
* **Live stats** – total tasks, completed tasks and note count update instantly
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

### ✨ Scroll Animations

* Reveal-on-scroll effects
* Smooth section transitions
* Improved visual experience

### 💬 Testimonials Section

* Student reviews and feedback
* Social proof design pattern

### 🚀 Performance Focused

* Lightweight implementation
* Pure HTML, CSS, and JavaScript
* No external frameworks required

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

### Design Techniques

* Flexbox
* CSS Grid
* Glassmorphism
* Responsive Design
* CSS Animations
* Gradient Effects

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

### Why Glassmorphism?

Glassmorphism provides a modern and premium user interface that aligns with current web design trends while maintaining readability and simplicity.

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

<img width="2850" height="1464" alt="Website_page1" src="https://github.com/user-attachments/assets/b4ac0411-ee35-4eb0-b8fc-f9ad3990b981" />
<img width="2848" height="1460" alt="Website_page2" src="https://github.com/user-attachments/assets/cff26209-fb2f-4502-8256-edf9db0a867e" />
<img width="2842" height="1464" alt="Website_page3" src="https://github.com/user-attachments/assets/0ea1d96c-55d5-4006-bbfb-787a204c54d1" />
<img width="2842" height="1460" alt="Website_page4" src="https://github.com/user-attachments/assets/6e0bc3ca-4c3e-4619-b893-c82b868407f9" />
<img width="2838" height="1454" alt="Website_page5" src="https://github.com/user-attachments/assets/0e5ae2c9-f3d5-4400-9b8f-af660cfdb703" />
<img width="2850" height="1458" alt="image" src="https://github.com/user-attachments/assets/dd5d898b-376f-4565-a22a-f1b99438fed2" />
<img width="2846" height="1462" alt="image" src="https://github.com/user-attachments/assets/9036991e-0490-4bc7-b6c5-15c80243c6fd" />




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
