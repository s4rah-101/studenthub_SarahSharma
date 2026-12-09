# 🎓 StudentHub

A modern, responsive student productivity platform built as part of a 6-week Full Stack Development Bootcamp (ISTE Summer School 2026, WebDev domain).

StudentHub is a student's personal academic command center: one place to organize tasks, notes, focus time, daily habits and useful links. It started as a landing page in Week 1 and grows each week into a full-stack app with authentication, backend APIs, a database, cloud deployment, Docker and CI/CD.

---

## 🌐 Live Demo

Deployed on Vercel:

```
https://<your-project>.vercel.app
```

> Replace this with the real link once the Vercel deployment is live.

---

## 📌 Project Overview

* **Week 1** – a responsive landing page that introduces StudentHub.
* **Week 2** – an interactive dashboard with five components whose data is saved in `localStorage`, styled with Tailwind CSS.
* **Week 3** – the whole site rebuilt as a **React** app (Vite), split into components, with **React Router** pages and state managed with **`useState`** and **`useEffect`**. *(current)*
* Week 4 – Node.js + MongoDB backend with REST APIs
* Week 5 – JWT authentication and cloud deployment
* Week 6 – Docker, CI/CD and a final live demo

---

## ⚛️ Week 3: React + React Router

### Pages (routes)

| Route | Page | What's on it |
|-------|------|--------------|
| `/` | `Home` | Landing page: hero, features, stats, reviews, call to action |
| `/dashboard` | `Dashboard` | Stats, progress bar and the five dashboard tools |
| `/about` | `About` | About the project, a profile card, the 6-week plan and the tech stack |
| anything else | `NotFound` | A friendly "page not found" with links back |

Links use React Router's `<Link>` / `<NavLink>`, so moving between pages happens **without a page reload**. Typing a URL such as `/about` directly also works (Vercel is told to send every path to `index.html` in `vercel.json`).

### Components

Every component lives in its own file:

| Component | File | Job |
|-----------|------|-----|
| `Navbar` | `src/components/Navbar.jsx` | Site-wide navigation, mobile menu and theme toggle; highlights the current page |
| `Footer` | `src/components/Footer.jsx` | Site-wide footer |
| `Dashboard` | `src/pages/Dashboard.jsx` | Holds the tasks and notes state and passes it to the panels as props |
| `StatsOverview` | `src/components/dashboard/StatsOverview.jsx` | Stat cards and progress bar, calculated from props |
| `TaskManager` | `src/components/dashboard/TaskManager.jsx` | Add, tick off, edit, delete (with Undo), filter, clear completed |
| `StickyNotes` | `src/components/dashboard/StickyNotes.jsx` | Create, click to edit, delete (with Undo) |
| `PomodoroTimer` | `src/components/dashboard/PomodoroTimer.jsx` | 25/5 minute timer that survives a refresh; counts today's sessions |
| `HabitTracker` | `src/components/dashboard/HabitTracker.jsx` | Daily habits that reset at midnight |
| `QuickLinks` | `src/components/dashboard/QuickLinks.jsx` | Saved bookmarks with address checking |
| `Home`, `About`, `NotFound` | `src/pages/` | The other pages |
| `ToastProvider` | `src/components/Toaster.jsx` | Small pop-up messages ("Task added", "Note deleted · Undo") |
| `BackToTop`, `ScrollToTop`, `Icon` | `src/components/` | Small helpers |

### How `useState` and `useEffect` are used

* **`useState`** drives everything that changes on screen: the task list, notes, the text in each form, the task filter, which task or note is being edited, the timer, habit ticks, saved links, the theme and whether the mobile menu is open.
* **`useEffect`** handles side effects:
  * `useLocalStorage` (`src/hooks/useLocalStorage.js`) reads saved data with `JSON.parse` when a component mounts, and a `useEffect` writes it back with `JSON.stringify` whenever it changes, so adding, editing and deleting are all saved.
  * The Pomodoro timer uses `useEffect` to tick while running (and clears the interval when it stops), to finish a session when time is up, and to show the countdown in the browser tab.
  * The Habit Tracker checks for a new day every minute and clears yesterday's ticks.
  * `App` applies the dark / light theme to the page; the Navbar listens to scrolling.
* **State lives in components, not global variables.** Tasks and notes sit in the `Dashboard` page because the stat cards need them too, and are passed down as props (`tasks`, `setTasks`). The timer reports its session count back up with an `onSessionsChange` prop.

---

## ✨ Features

### 🗂️ Student Dashboard

| Component | What it does |
|-----------|--------------|
| **Task Manager** | Add a task (button or Enter), tick it off, edit it with the pencil button, delete it. Filter by All / Active / Done; clear all completed tasks at once. |
| **Sticky Notes** | Notes with a title and body, shown as colourful cards. Click a card to edit it; the × deletes it. Ctrl + Enter saves. |
| **Pomodoro Timer** | 25 minute focus / 5 minute break with Start, Pause, Reset and a progress ring. Keeps running after a refresh. |
| **Habit Tracker** | Tick off daily habits (Read, Exercise, Drink water…); ticks clear at midnight or with Reset. |
| **Quick Links** | Save a name and web address as a card that opens in a new tab. Only real web addresses are accepted. |

Also: live stats, a progress bar, today's date with a greeting, jump links to each tool, and **Undo** after deleting a task, note or link.

### 🎨 Design

* Calm "paper notebook" look: ruled paper, a red margin line, sticky notes and washi tape
* Serif headings (Newsreader), clean body text (Figtree) and handwritten notes (Caveat)
* Hand-drawn doodles that draw themselves in (GSAP), respecting "reduce motion"
* Dark mode that is remembered between visits
* Fully responsive, from phones to wide screens

---

## 🛠️ Technologies Used

* **React 19** with **Vite**
* **React Router** (client-side routing)
* **Tailwind CSS v4** (installed with npm, built by Vite)
* **GSAP + ScrollTrigger** (animations)
* **localStorage** (saved data, until the Week 4 backend)
* **Vercel** (hosting), Git and GitHub

---

## 📂 Project Structure

```plaintext
studenthub_SarahSharma/
├── index.html              # Vite entry page (fonts, theme before React loads)
├── vite.config.js          # React + Tailwind plugins
├── vercel.json             # Send every route to index.html
├── package.json
├── public/
│   └── favicon.svg
├── screenshots/            # Images used in this README
└── src/
    ├── main.jsx            # Starts React with the router and toasts
    ├── App.jsx             # Theme state, Navbar, Routes, Footer
    ├── index.css           # Tailwind, theme colours, notebook styles
    ├── pages/
    │   ├── Home.jsx
    │   ├── Dashboard.jsx
    │   ├── About.jsx
    │   └── NotFound.jsx
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   ├── Toaster.jsx
    │   ├── BackToTop.jsx
    │   ├── ScrollToTop.jsx
    │   ├── Icon.jsx
    │   └── dashboard/
    │       ├── StatsOverview.jsx
    │       ├── TaskManager.jsx
    │       ├── StickyNotes.jsx
    │       ├── PomodoroTimer.jsx
    │       ├── HabitTracker.jsx
    │       ├── QuickLinks.jsx
    │       └── PanelTitle.jsx
    ├── hooks/
    │   ├── useLocalStorage.js
    │   └── usePageAnimations.js
    └── utils/
        └── storage.js
```

---

## ▶️ Run Locally

You need [Node.js](https://nodejs.org) 20.19+ or 22.12+.

```bash
git clone https://github.com/s4rah-101/studenthub_SarahSharma.git
cd studenthub_SarahSharma
npm install
npm run dev
```

Then open http://localhost:5173.

To make a production build: `npm run build` (output goes to `dist/`), and `npm run preview` to try it.

---

## 🚀 Deploying to Vercel

1. Sign in at [vercel.com](https://vercel.com) with GitHub.
2. **Add New → Project**, pick the `studenthub_SarahSharma` repository and click **Deploy**. Vercel detects Vite by itself (build command `npm run build`, output folder `dist`).
3. Every push to `main` deploys again automatically.

---

## 🎨 Design Decisions

### Why React?

The Week 2 dashboard was one long script that found elements and rebuilt them by hand. In React each tool is a component that describes what it should look like for the current state, and React updates the page when the state changes. That made features like Undo and editing much simpler.

### Why keep tasks and notes in the Dashboard?

The stat cards and progress bar need the same data as the Task Manager and Sticky Notes. Keeping it in their shared parent, the Dashboard page, means there is one copy of the data, passed down as props.

### Why a `useLocalStorage` hook?

Five components save data in the same way. One small hook (`useState` + a `useEffect` that saves on every change) keeps that logic in one place instead of five.

### Why Vercel instead of GitHub Pages?

With React Router, addresses like `/about` don't exist as real files. GitHub Pages would return a 404 when you refresh on them; Vercel can send every address to `index.html` so React Router shows the right page.

### Why a notebook style?

Students already live in notebooks, so the design borrows from them: ruled paper, a red margin line, sticky notes and pen marks. Soft colours keep it calm to use every day.

### Saved data

| Key | What's stored |
|-----|---------------|
| `studenthub_tasks` | List of tasks: text and done state |
| `studenthub_notes` | List of notes: title and body |
| `studenthub_pomodoro` | Today's session count, timer mode, time left |
| `studenthub_habits` | Today's date and the habits ticked off |
| `studenthub_links` | List of saved links: name and address |
| `studenthub_theme` | Light or dark mode |

The keys are the same as in Week 2, so data saved by the old version still shows up.

---

## 📸 Screenshots

### Home
![Home page hero](screenshots/hero.png)

### Dashboard
![Dashboard with stats and progress](screenshots/dashboard.png)
![Task manager and sticky notes](screenshots/dashboard-panels.png)
![Pomodoro timer, habit tracker and quick links](screenshots/focus-tools.png)

### About
![About page with profile and roadmap](screenshots/about.png)

### Features and Reviews
![Features and stats](screenshots/features.png)
![Student reviews](screenshots/reviews.png)

### Dark Mode
![Home page in dark mode](screenshots/dark.png)
![Dashboard in dark mode](screenshots/dark-dashboard.png)
![Focus tools in dark mode](screenshots/dark-focus-tools.png)

### Mobile
<img src="screenshots/mobile.png" alt="Home page on a phone" width="320"> <img src="screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="320">

---

## 📈 Learning Outcomes

* Responsive design with Tailwind CSS
* Splitting a UI into React components with props
* Managing state with `useState` and side effects with `useEffect`
* Writing a custom hook (`useLocalStorage`)
* Client-side routing with React Router
* Saving data with `localStorage`
* Building timers with timestamps so they stay accurate
* Deploying a single-page app on Vercel
* Git and GitHub workflows

---

## 👩‍💻 Author

**Sarah Sharma**, B.Tech Student

GitHub: https://github.com/s4rah-101

---

## 📜 License

This project was created for educational and learning purposes as part of a Full Stack Development Bootcamp.

© 2026 Sarah Sharma. All Rights Reserved.
