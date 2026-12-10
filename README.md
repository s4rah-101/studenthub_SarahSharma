# 🎓 StudentHub

**Your whole semester on one page.** StudentHub is a full-stack productivity app for students: tasks, sticky notes, an income and expense tracker, a Pomodoro timer, a habit tracker and quick links, plus an **Analytics** page that turns all of it into charts.

Each student has their own account (JWT authentication), and their data is saved in MongoDB through a REST API built with Express.

A personal project by Sarah Sharma, built to keep my own semester on track.

---

## 🌐 Live Links

| | URL |
| **Frontend** (React on Vercel) | [studenthub-one-lemon.vercel.app](https://studenthub-one-lemon.vercel.app) |
| **Backend API** (Express on Vercel) | [studenthub-api-seven.vercel.app](https://studenthub-api-seven.vercel.app) · [health check](https://studenthub-api-seven.vercel.app/api/health) |
| **Backend API** (Express on Vercel) | `https://<your-backend>.vercel.app` |
> Opening the backend URL in a browser shows a short JSON description of the API. Both projects redeploy automatically on every push to `main`.
> Replace both with the real links after deploying (see [Deploying to Vercel](#-deploying-to-vercel)). Opening the backend URL in a browser shows a short JSON description of the API.

---

## ✨ Features

### 🔐 Accounts
* **Sign up and log in** with email and password. Passwords are hashed with bcrypt, and logging in returns a **JWT**.
* Clear, friendly errors shown on the page:
  * *This email is already in use. Please log in instead.*
  * *Incorrect password. Please try again.*
  * *No account found with this email. Did you mean to sign up?*
  * *Email is required* / *Password must be at least 6 characters* (checked in the browser before sending)
  * *Something went wrong. Please try again.* (network or server problems)
* **Protected routes**: `/dashboard` and `/analytics` send logged-out visitors to the login page, then back to the page they wanted after they log in.
* An expired or tampered token logs the user out with *Your session has expired. Please log in again.*

### 💰 Income and Expense Tracker
* An **Expense / Income** switch when adding an entry, with categories for each type.
* **Balance cards**: Total income, Total expenses and **Net balance = Income − Expenses**.
* Income shown in **green** with a `+`, expenses in **red** with a `−`.
* Filter by **All / Income / Expenses** and by category.
* Edit any entry, delete with **Undo**, and **export to CSV**.

### 🗂️ Dashboard
* **Task Manager**: add, edit, tick off and delete tasks, clear completed (with Undo).
* **Sticky Notes**: quick notes with a title and body.
* **Pomodoro Timer**: 25 minute focus and 5 minute breaks. It uses timestamps, so it stays accurate in a background tab.
* **Habit Tracker**: five daily habits that reset each day.
* **Quick Links**: your most used sites.
* **Stats overview**: tasks done, notes, focus sessions today and net balance.

### 📊 Analytics (bonus feature: Option B, charts with Recharts)
* Headline numbers: **saved this month**, **savings rate**, **task streak** and **focus hours this week**.
* **Income vs expenses** per month (grouped bars).
* **Where your money goes**: spending by category, for this month or all time.
* **Daily spending** over the last 30 days.
* **Tasks**: done vs pending, with a 14-day activity strip.
* **Focus time**: Pomodoro sessions per day.
* **Habit heatmap**: GitHub-style grid of the last 16 weeks.
* Every chart has a one-line takeaway, hover tooltips, a friendly empty state and a **Show as table** view. The colours were checked for colour-blind readers in both light and dark mode.

### 🎨 Design
* A calm "paper notebook" look, with **light and dark mode**.
* **GSAP motion**: a word-by-word hero intro, scroll-triggered reveals, bars that grow and a heatmap that pops in, a 3D tilt on cards, magnetic buttons, smooth page transitions and a reading-progress bar. All of it switches off for people who prefer reduced motion.
* Careful typography: Newsreader for headings (with optical sizing), Figtree for text, Caveat for handwritten notes, balanced headline wrapping.
* Fully responsive, from 320px phones to wide screens.
* **Loading skeletons**, error states with **Try again**, toasts, and Undo for anything destructive.
* Accessible: labelled fields, keyboard friendly menus, visible focus and `prefers-reduced-motion` support.

---

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router 7, Tailwind CSS 4, GSAP (ScrollTrigger), Recharts |
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB Atlas |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Security | `helmet`, `cors` allow-list, `express-rate-limit` on login and signup |
| Testing | Node's built-in test runner + `supertest` (14 API tests) |
| CI | GitHub Actions: backend tests against a MongoDB service, plus the frontend build |
| Hosting | Vercel (two projects: `frontend` and `backend`) |

---

## 📂 Project Structure

```
studenthub_SarahSharma/
├── backend/                     Express API (MVC)
│   ├── server.js                Starts the server locally; exports the app for Vercel
│   ├── app.js                   Middleware, CORS and routes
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
│   ├── vercel.json              Sends every route to index.html (SPA)
│   └── src/
│       ├── api/                 fetch wrapper + one file per resource
│       ├── context/             AuthContext (user, token, login, logout)
│       ├── hooks/               useApiList, useLocalStorage, ...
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

### 1. Backend (terminal 1)

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values (see the table below)
npm run dev              # http://localhost:5000
```

Run the API tests (they use a separate `studenthub_test` database):

```bash
npm test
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
| `CLIENT_ORIGIN` | ✅ on Vercel | `https://<your-frontend>.vercel.app` | Frontend URL allowed by CORS (comma-separate several). `http://localhost:5173` is always allowed |
| `PORT` | | `5000` | Local port only |

### `frontend/.env`

| Variable | Required | Example | What it is |
|---|---|---|---|
| `VITE_API_URL` | ✅ | `https://<your-backend>.vercel.app` | Where the React app sends API requests (no trailing slash) |

---

## 📡 REST API

Base URL: `http://localhost:5000` locally, or the backend Vercel URL. Every route except auth and health needs the header `Authorization: Bearer <token>`. Users can only see and change **their own** data; another user's id returns 404.

### Auth

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/signup` | `{ name, email, password }` | `201 { token, user }` | `400` invalid field, `409` email in use |
| POST | `/api/auth/login` | `{ email, password }` | `200 { token, user }` | `400` missing field, `404` no account, `401` wrong password |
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

Errors always come back as `{ "message": "..." }`: `400` bad input, `401` not logged in, `404` not found, `409` duplicate, `500` server error.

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

The repo is a monorepo, so it becomes **two Vercel projects** from the same GitHub repository.

### 1. MongoDB Atlas
1. Create a free cluster and a database user.
2. **Network Access → Add IP Address → `0.0.0.0/0`** (Vercel's servers don't have fixed IPs).
3. Copy the connection string and add the database name: `.../studenthub?retryWrites=true&w=majority`.

### 2. Backend project
1. Vercel → **Add New Project** → import this repo.
2. **Root Directory: `backend`**. Framework preset: *Other*. Leave the build settings empty.
3. Environment variables: `MONGO_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` (fill this in after step 3, then redeploy).
4. Deploy. Opening `https://<backend>.vercel.app/api/health` should show `"database": "connected"`.

`backend/vercel.json` runs `server.js` as a serverless function, and `server.js` exports the Express app:

```json
{
  "version": 2,
  "builds": [{ "src": "server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "server.js" }]
}
```

### 3. Frontend project
1. **Add New Project** → the same repo again.
2. **Root Directory: `frontend`**. Vite is detected automatically.
3. Environment variable: `VITE_API_URL = https://<backend>.vercel.app`.
4. Deploy, then put this URL in the backend's `CLIENT_ORIGIN` and **redeploy the backend**.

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
They are two separate deployments. The React app reads the API address from `VITE_API_URL`, which Vite builds into the bundle. The API only accepts browser requests from origins in `CLIENT_ORIGIN` (plus `localhost:5173`) through its CORS settings. On Vercel the API runs as a serverless function, so `config/db.js` caches the MongoDB connection and reuses it between requests instead of reconnecting every time.

### Other decisions
* **MVC on the backend.** Routes only map URLs, controllers hold the logic, and models hold the data rules. Each part is small and easy to test.
* **Optimistic updates with rollback.** Ticking a task updates the screen instantly. If the request fails, the change is undone and a toast explains why.
* **Undo instead of "Are you sure?".** Deleting is instant, and Undo puts the item back exactly where it was (same position, same date).
* **One error format.** A central error handler turns validation, bad ids, duplicate emails and crashes into `{ message }` with the right status code, so the frontend can show it directly.
* **Lazy-loaded charts.** The Analytics page and Recharts load only when the page is opened, which keeps the first load fast.

---

## 📸 Screenshots

### Home
![Home page hero](screenshots/hero.png)
![Features and stats](screenshots/features.png)

### Sign up
![Sign up page with password strength meter](screenshots/signup.png)

### Dashboard
![Dashboard with greeting and stats](screenshots/dashboard.png)
![Task manager and sticky notes](screenshots/dashboard-panels.png)
![Pomodoro timer, habit tracker and quick links](screenshots/focus-tools.png)

### Income and Expense Tracker
![Balance cards, income and expense entries](screenshots/expenses.png)

### Analytics
![Analytics headline numbers](screenshots/analytics.png)
![Income vs expenses and spending by category](screenshots/analytics-money.png)
![Daily spending, tasks, focus time and habit heatmap](screenshots/analytics-habits.png)

### About
![About page with profile and roadmap](screenshots/about.png)

### Dark Mode
![Home page in dark mode](screenshots/dark.png)
![Dashboard in dark mode](screenshots/dark-dashboard.png)
![Expense tracker in dark mode](screenshots/dark-expenses.png)
![Analytics in dark mode](screenshots/dark-analytics.png)

### Mobile
<img src="screenshots/mobile.png" alt="Home page on a phone" width="260"> <img src="screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="260"> <img src="screenshots/mobile-analytics.png" alt="Analytics on a phone" width="260">

---

## 🗺️ Roadmap

* ✅ Accounts with secure login (JWT)
* ✅ Tasks, notes and money saved to the cloud
* ✅ Analytics with charts and a habit heatmap
* ✅ Dark mode and a layout that works on phones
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
* Writing API tests and running them in CI
* Deploying a frontend and a serverless backend on Vercel, with CORS and environment variables

---

## 👩‍💻 Author

**Sarah Sharma**, B.Tech Student

GitHub: https://github.com/s4rah-101

---

## 📜 License

© 2026 Sarah Sharma. All rights reserved.
