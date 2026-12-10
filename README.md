<div align="center">

# 🎓 StudentHub

### Your whole semester on one page.

Tasks, notes, money, focus time and habits in one calm dashboard, with charts that show how your semester is going.

**[🚀 Open the live app →](https://studenthub-one-lemon.vercel.app)**

[![Live on Vercel](https://img.shields.io/badge/Live-studenthub--one--lemon.vercel.app-000?logo=vercel&logoColor=white)](https://studenthub-one-lemon.vercel.app)
[![CI](https://github.com/s4rah-101/studenthub_SarahSharma/actions/workflows/ci.yml/badge.svg)](https://github.com/s4rah-101/studenthub_SarahSharma/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Express 5](https://img.shields.io/badge/Express-5-000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-motion-88CE02?logo=greensock&logoColor=black)

<img src="screenshots/hero.png" alt="StudentHub home page" width="900">

</div>

---

## 🌐 Live Links

| | URL |
|---|---|
| 🖥️ **Website** | **[studenthub-one-lemon.vercel.app](https://studenthub-one-lemon.vercel.app)** |
| ⚙️ **REST API** | [studenthub-api-seven.vercel.app](https://studenthub-api-seven.vercel.app) |
| 💚 **API health** | [studenthub-api-seven.vercel.app/api/health](https://studenthub-api-seven.vercel.app/api/health) |

**Try it in 30 seconds:** open the website, click **Get started**, create an account (any email works, nothing is sent to it), add a task and an expense, then open **Analytics**.

> Both projects redeploy automatically on every push to `main`. Opening the API URL shows a short JSON list of its endpoints.

---

## 📑 Contents

[Why I built it](#-why-i-built-it) · [Features](#-features) · [Screenshots](#-screenshots) · [Architecture](#%EF%B8%8F-architecture) · [Tech stack](#%EF%B8%8F-tech-stack) · [Run locally](#%EF%B8%8F-run-locally) · [Environment variables](#-environment-variables) · [REST API](#-rest-api) · [Deploying](#-deploying-to-vercel) · [Technical decisions](#-technical-decisions) · [Testing](#-testing-and-ci) · [Roadmap](#%EF%B8%8F-roadmap)

---

## 💡 Why I Built It

My semester lived in five places: a to-do app, a notes app, a spreadsheet for money, a timer on my phone and a habit tracker I kept forgetting about. StudentHub puts all of it on one page, saves it to my account so it follows me between devices, and turns it into charts so I can actually see whether I'm saving money, finishing tasks and keeping my habits.

A personal project by **Sarah Sharma**.

---

## ✨ Features

### 🔐 Accounts
* **Sign up and log in** with email and password. Passwords are hashed with bcrypt, and logging in returns a **JWT**.
* Clear, friendly errors right on the form:
  * *This email is already in use. Please log in instead.*
  * *Incorrect password. Please try again.*
  * *No account found with this email. Did you mean to sign up?*
  * *Email is required* / *Password must be at least 6 characters* (checked in the browser before sending)
  * *Something went wrong. Please try again.* (network or server problems)
* A live password-strength meter on sign up.
* **Protected routes**: `/dashboard` and `/analytics` send logged-out visitors to the login page, then back to the page they wanted after they log in.
* An expired or tampered token logs the user out with *Your session has expired. Please log in again.*

### 💰 Income and Expense Tracker
* An **Expense / Income** switch when adding an entry, with categories for each type.
* **Balance cards**: Total income, Total expenses and **Net balance = Income − Expenses**.
* Income in **green** with a `+`, expenses in **red** with a `−`.
* Filter by **All / Income / Expenses** and by category.
* Edit any entry, delete with **Undo**, and **export to CSV**.

### 🗂️ Dashboard
* **Task Manager**: add, edit, tick off and delete tasks, clear completed (with Undo).
* **Sticky Notes**: quick notes with a title and body.
* **Pomodoro Timer**: 25-minute focus and 5-minute breaks. It uses timestamps, so it stays accurate in a background tab, and shows the countdown in the tab title.
* **Habit Tracker**: five daily habits that reset each day.
* **Quick Links**: your most-used sites.
* **Stats overview**: tasks done, notes, focus sessions today and net balance.

### 📊 Analytics
* Headline numbers: **saved this month**, **savings rate**, **task streak** and **focus hours this week**.
* **Income vs expenses** per month (grouped bars).
* **Where your money goes**: spending by category, for this month or all time.
* **Daily spending** over the last 30 days.
* **Tasks**: done vs pending, with a 14-day activity strip.
* **Focus time**: Pomodoro sessions per day.
* **Habit heatmap**: a GitHub-style grid of the last 16 weeks.
* Every chart has a one-line takeaway, hover tooltips, a friendly empty state and a **Show as table** view. The colours were checked for colour-blind readers in both light and dark mode.

### 🎨 Design and Motion
* A calm "paper notebook" look, with **light and dark mode**.
* **GSAP motion**: a word-by-word hero intro, scroll-triggered reveals, bars that grow and a heatmap that pops in, a 3D tilt on cards, magnetic buttons, smooth page transitions and a reading-progress bar. All of it switches off for people who prefer reduced motion.
* Careful typography: Newsreader for headings (with optical sizing), Figtree for text, Caveat for handwritten notes, and balanced headline wrapping.
* Fully responsive, from 320px phones to wide screens.
* **Loading skeletons**, error states with **Try again**, toasts, and Undo for anything destructive.
* Accessible: labelled fields, keyboard-friendly menus, visible focus and `prefers-reduced-motion` support.

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="screenshots/dashboard.png" alt="Dashboard with greeting and stats"><p align="center"><b>Dashboard</b></p></td>
    <td width="50%"><img src="screenshots/expenses.png" alt="Income and expense tracker"><p align="center"><b>Income and expense tracker</b></p></td>
  </tr>
  <tr>
    <td><img src="screenshots/analytics.png" alt="Analytics headline numbers"><p align="center"><b>Analytics</b></p></td>
    <td><img src="screenshots/analytics-money.png" alt="Income vs expenses and spending by category"><p align="center"><b>Money charts</b></p></td>
  </tr>
  <tr>
    <td><img src="screenshots/dark-dashboard.png" alt="Dashboard in dark mode"><p align="center"><b>Dark mode</b></p></td>
    <td><img src="screenshots/signup.png" alt="Sign up page with password strength meter"><p align="center"><b>Sign up</b></p></td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/mobile.png" alt="Home page on a phone" width="230">
  <img src="screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="230">
  <img src="screenshots/mobile-analytics.png" alt="Analytics on a phone" width="230">
</p>

<details>
<summary><b>More screenshots</b> (home, focus tools, habits, about, dark mode)</summary>

### Home
![Features and stats](screenshots/features.png)

### Dashboard panels
![Task manager and sticky notes](screenshots/dashboard-panels.png)
![Pomodoro timer, habit tracker and quick links](screenshots/focus-tools.png)

### Analytics
![Daily spending, tasks, focus time and habit heatmap](screenshots/analytics-habits.png)

### About
![About page with profile and roadmap](screenshots/about.png)

### Dark mode
![Home page in dark mode](screenshots/dark.png)
![Expense tracker in dark mode](screenshots/dark-expenses.png)
![Analytics in dark mode](screenshots/dark-analytics.png)

</details>

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U([Student's browser]) -->|HTTPS| F[React app<br/>Vercel static hosting]
    F -->|"fetch + Authorization: Bearer JWT"| A[Express API<br/>Vercel serverless function]
    A -->|Mongoose| D[(MongoDB Atlas)]
    A -. CORS allow-list .-> F
```

* **Frontend** (`frontend/`): a React single-page app built by Vite. It reads the API address from `VITE_API_URL` at build time.
* **Backend** (`backend/`): an Express app in an MVC layout. On Vercel it runs as one serverless function; locally it listens on port 5000.
* **Database**: MongoDB Atlas. Every document stores its owner's id, and every query filters by it.

---

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router 7, Tailwind CSS 4, GSAP (ScrollTrigger), Recharts |
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB Atlas |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Security | `helmet`, `cors` allow-list, `express-rate-limit` on login and signup |
| Testing | Node's built-in test runner + `supertest` (15 API tests) |
| CI | GitHub Actions: backend tests against a real MongoDB, plus the frontend build |
| Hosting | Vercel (two projects from one repo: `frontend` and `backend`) |

---

## 📂 Project Structure

```
studenthub_SarahSharma/
├── backend/                     Express API (MVC)
│   ├── server.js                Starts the server locally; exports the app for Vercel
│   ├── app.js                   Middleware, CORS, health check and routes
│   ├── vercel.json              Vercel build config for the API
│   ├── config/db.js             MongoDB connection (cached for serverless)
│   ├── models/                  User, Expense, Task, Note (Mongoose schemas)
│   ├── controllers/             Logic for auth, expenses, tasks and notes
│   ├── routes/                  URL → controller mapping
│   ├── middleware/              auth (JWT check), validateId, errorHandler
│   ├── utils/                   createToken, httpError
│   ├── tests/                   API tests (node:test + supertest)
│   └── StudentHub.postman_collection.json
│
├── frontend/                    React app (Vite)
│   ├── vercel.json              Sends every route to index.html (SPA) and caches assets
│   └── src/
│       ├── api/                 fetch wrapper + one file per resource
│       ├── context/             AuthContext (user, token, login, logout)
│       ├── hooks/               useApiList, useLocalStorage, usePageAnimations (GSAP)
│       ├── components/
│       │   ├── auth/            AuthLayout, FormField
│       │   ├── dashboard/       TaskManager, StickyNotes, ExpenseTracker, ...
│       │   ├── analytics/       One component per chart
│       │   └── ui/              Loading and error states
│       ├── pages/               Home, About, Login, Signup, Dashboard, Analytics, NotFound
│       └── utils/               money, analytics, validation, storage helpers
│
├── .github/workflows/ci.yml     Tests and build on every push
└── screenshots/
```

---

## ▶️ Run Locally

You need **Node.js 20+** and a MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB installed on your computer.

```bash
git clone https://github.com/s4rah-101/studenthub_SarahSharma.git
cd studenthub_SarahSharma
```

### 1. Backend (terminal 1)

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values (see the table below)
npm run dev              # http://localhost:5000
```

### 2. Frontend (terminal 2)

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000
npm run dev              # http://localhost:5173
```

Open http://localhost:5173, create an account, and you're in.

---

## 🔑 Environment Variables

**Never commit `.env` files.** They are in `.gitignore`; only the `.env.example` templates are committed.

### `backend/.env`

| Variable | Required | Example | What it is |
|---|---|---|---|
| `MONGO_URI` | ✅ | `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/studenthub` | MongoDB connection string |
| `JWT_SECRET` | ✅ | a long random string | Signs the login tokens. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | | `7d` | How long a login lasts |
| `CLIENT_ORIGIN` | ✅ on Vercel | `https://studenthub-one-lemon.vercel.app` | Frontend URL allowed by CORS (comma-separate several). `http://localhost:5173` is always allowed |
| `PORT` | | `5000` | Local port only |

### `frontend/.env`

| Variable | Required | Example | What it is |
|---|---|---|---|
| `VITE_API_URL` | ✅ | `https://studenthub-api-seven.vercel.app` | Where the React app sends API requests (no trailing slash) |

---

## 📡 REST API

Base URL: **`https://studenthub-api-seven.vercel.app`** (or `http://localhost:5000` locally). Every route except auth and health needs the header `Authorization: Bearer <token>`. Users can only see and change **their own** data; another user's id returns 404.

### Auth

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/signup` | `{ name, email, password }` | `201 { token, user }` | `400` invalid field, `409` email in use |
| POST | `/api/auth/login` | `{ email, password }` | `200 { token, user }` | `400` missing field, `404` no account, `401` wrong password, `429` too many attempts |
| GET | `/api/auth/me` | | `200 { user }` | `401` |

### Money, tasks and notes

| Method | Endpoint | What it does | Success |
|---|---|---|---|
| GET | `/api/expenses?type=income\|expense` | List entries, newest first (filter optional) | `200` |
| POST | `/api/expenses` | Add `{ type, title, amount, category, date? }` | `201` |
| PUT / PATCH | `/api/expenses/:id` | Update an entry | `200` |
| DELETE | `/api/expenses/:id` | Delete an entry | `200` |
| GET | `/api/tasks` | List tasks | `200` |
| POST | `/api/tasks` | Add `{ text }` | `201` |
| PUT / PATCH | `/api/tasks/:id` | Edit text or set `completed` | `200` |
| DELETE | `/api/tasks/:id` | Delete a task | `200` |
| DELETE | `/api/tasks/completed` | Clear all completed tasks | `200 { deleted }` |
| GET / POST | `/api/notes` | List / add `{ title, body }` | `200` / `201` |
| PUT / PATCH / DELETE | `/api/notes/:id` | Update / delete a note | `200` |
| GET | `/api/health` | API and database status | `200` |

Errors always come back as `{ "message": "..." }`: `400` bad input, `401` not logged in, `404` not found, `409` duplicate, `429` rate limited, `500` server error, `503` database unreachable.

**Try it with curl:**

```bash
API=https://studenthub-api-seven.vercel.app
TOKEN=$(curl -s -X POST $API/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"your-password"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
curl -s $API/api/expenses -H "Authorization: Bearer $TOKEN"
```

**Postman:** import [`backend/StudentHub.postman_collection.json`](backend/StudentHub.postman_collection.json). Run *Log in* first and the token is saved for every other request.

### The Expense model

```js
{
  user:     ObjectId,                      // owner (from the JWT, never from the request body)
  type:     "income" | "expense",          // enum, default "expense"
  title:    String,                        // required, up to 80 characters
  amount:   Number,                        // 0.01 – 10,000,000
  category: String,                        // must match the type's category list
  date:     Date                           // defaults to now
}
```

---

## 🚀 Deploying to Vercel

The repo is a monorepo, so it becomes **two Vercel projects** from the same GitHub repository. This is exactly how the live site is set up.

### 1. MongoDB Atlas
1. Create a free cluster and a database user with *read and write* access.
2. **Network Access → Add IP Address → `0.0.0.0/0`** (Vercel's servers don't have fixed IPs), and give the user a long, generated password.
3. Copy the connection string and add the database name: `.../studenthub?retryWrites=true&w=majority`.

### 2. Backend project (`studenthub-api`)
1. Vercel → **Add New → Project** → import this repo. Vercel detects both apps; pick **Import single project** next to `backend`.
2. **Root Directory: `backend`**, preset **Express**. Leave the build settings empty.
3. Environment variables: `MONGO_URI` and `JWT_SECRET` (mark both *Sensitive*).
4. Deploy. `https://<backend>.vercel.app/api/health` should show `"database": "connected"`.

`backend/vercel.json` runs `server.js` as a serverless function, and `server.js` exports the Express app:

```json
{
  "version": 2,
  "builds": [{ "src": "server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "server.js" }]
}
```

### 3. Frontend project (`studenthub`)
1. **Add New → Project** → the same repo, then **Import single project** next to `frontend`.
2. **Root Directory: `frontend`**, preset **Vite**.
3. Environment variable: `VITE_API_URL = https://<backend>.vercel.app`.
4. Deploy.

### 4. Connect them
In the backend project: **Settings → Environment Variables → `CLIENT_ORIGIN = https://<frontend>.vercel.app`**, then **Redeploy**. Without this, the browser blocks the frontend's requests (CORS).

`frontend/vercel.json` sends every path to `index.html`, so refreshing `/dashboard` works.

---

## 🧠 Technical Decisions

### Why MongoDB?
Each item (a task, a note, an entry) is a small, self-contained document that belongs to one user, so a document database fits well. Mongoose adds schemas and validation on top: the `type` enum, amount limits, and categories that must match the type. Atlas also has a free tier that works well with Vercel.

### How JWT protects the routes
1. On login, the server checks the bcrypt hash and signs a token holding only the user's id (`jwt.sign({ id }, JWT_SECRET, { expiresIn: "7d" })`).
2. The React app stores it in `localStorage` and sends `Authorization: Bearer <token>` with every request.
3. The `protect` middleware verifies the signature and expiry, loads the user, and sets `req.user`. With no token, an invalid token or an expired one, the API returns `401`.
4. Every query includes `user: req.user._id`, so even with a valid token nobody can read or change someone else's data.
5. On the frontend, `ProtectedRoute` redirects logged-out visitors to `/login`, and any `401` from the API logs the user out automatically.

### How the frontend and backend connect on Vercel
They are two separate deployments. The React app reads the API address from `VITE_API_URL`, which Vite builds into the bundle. The API only accepts browser requests from origins in `CLIENT_ORIGIN` (plus `localhost:5173`). On Vercel the API runs as a serverless function, so `config/db.js` caches the MongoDB connection and reuses it between requests instead of reconnecting every time.

### Security
* Passwords hashed with bcrypt; the hash is never sent back.
* `helmet` security headers, a 100 KB JSON body limit and a strict CORS allow-list.
* Login and signup are rate limited to 20 attempts per 15 minutes per visitor. On Vercel the app trusts one proxy hop, so the limit counts each visitor's real IP rather than Vercel's.
* Ids are validated before they reach MongoDB, and every query is scoped to the logged-in user.
* Secrets live only in Vercel's environment variables and local `.env` files.

### Other decisions
* **MVC on the backend.** Routes only map URLs, controllers hold the logic, and models hold the data rules.
* **Optimistic updates with rollback.** Ticking a task updates the screen instantly. If the request fails, the change is undone and a toast explains why.
* **Undo instead of "Are you sure?".** Deleting is instant, and Undo puts the item back exactly where it was.
* **One error format.** A central error handler turns validation errors, bad ids, duplicate emails and crashes into `{ message }` with the right status code, so the frontend can show it directly.
* **Lazy-loaded charts.** The Analytics page and Recharts load only when the page is opened, which keeps the first load fast.
* **Motion as one hook.** `usePageAnimations` reads `data-reveal`, `data-stagger`, `data-tilt` and similar attributes, so pages declare their motion in markup and all of it is cleaned up and disabled for reduced motion in one place.

---

## 🧪 Testing and CI

```bash
cd backend
npm test      # 15 tests, against a separate studenthub_test database
```

The tests cover signup and login (including the wrong-password, unknown-email and duplicate-email errors), protected routes, per-user data isolation, the income and expense rules, tasks, notes and the health check.

On every push and pull request, [GitHub Actions](.github/workflows/ci.yml) runs the backend tests against a real MongoDB service and makes a production build of the frontend. Vercel then deploys both projects from `main`.

---

## 🗺️ Roadmap

* ✅ Accounts with secure login (JWT)
* ✅ Tasks, notes and money saved to the cloud
* ✅ Analytics with charts and a habit heatmap
* ✅ Dark mode, GSAP motion and a layout that works on phones
* ✅ Deployed on Vercel with CI
* ⬜ Monthly budgets with a heads-up when you overspend
* ⬜ Deadline reminders for tasks
* ⬜ Install on your phone like an app (PWA)

## 📈 What I Learned Building It

* Building a REST API with Express in an MVC structure, with proper status codes
* Modelling and validating data with Mongoose, and keeping each user's data separate
* Authentication with bcrypt and JWT, plus protected routes on both server and client
* React components, hooks, context and routing
* Handling loading, empty and error states so the UI never looks broken
* Charts with Recharts, and choosing colours that work for colour-blind readers
* Animation with GSAP and ScrollTrigger, while respecting reduced-motion settings
* Writing API tests and running them in CI
* Deploying a frontend and a serverless backend on Vercel, with CORS, proxies and environment variables

---

## 👩‍💻 Author

**Sarah Sharma**, B.Tech student · [GitHub @s4rah-101](https://github.com/s4rah-101)

If you try StudentHub and something breaks, please [open an issue](https://github.com/s4rah-101/studenthub_SarahSharma/issues).

## 📜 License

© 2026 Sarah Sharma. All rights reserved.
