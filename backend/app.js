// The Express app: middleware and routes. It does not listen on a port,
// so the same app runs locally (server.js) and on Vercel (serverless).

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth");
const expenseRoutes = require("./routes/expenses");
const taskRoutes = require("./routes/tasks");
const noteRoutes = require("./routes/notes");

const app = express();

// On Vercel every request arrives through one proxy hop. Trusting it makes
// req.ip the visitor's real IP, so the login rate limit counts per visitor
// instead of treating everyone as the same address.
if (process.env.VERCEL) app.set("trust proxy", 1);

// ----- Security and parsing -----
app.use(helmet());

// Only the StudentHub frontend(s) may call this API from a browser:
// the deployed frontend (CLIENT_ORIGIN, comma-separated if several)
// plus the local Vite dev server.
const LOCAL_FRONTEND = "http://localhost:5173";
const allowedOrigins = [
    ...(process.env.CLIENT_ORIGIN || "").split(",").map(origin => origin.trim().replace(/\/$/, "")),
    LOCAL_FRONTEND
].filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        // No origin = Postman, curl or server-to-server: allowed
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        callback(null, false);
    },
    credentials: true
}));

app.use(express.json({ limit: "100kb" }));

// ----- Info routes (no database needed) -----
app.get("/", (req, res) => {
    res.json({
        name: "StudentHub API",
        status: "ok",
        endpoints: {
            auth: ["POST /api/auth/signup", "POST /api/auth/login", "GET /api/auth/me"],
            expenses: ["GET /api/expenses", "POST /api/expenses", "PUT /api/expenses/:id", "DELETE /api/expenses/:id"],
            tasks: ["GET /api/tasks", "POST /api/tasks", "PUT /api/tasks/:id", "DELETE /api/tasks/:id", "DELETE /api/tasks/completed"],
            notes: ["GET /api/notes", "POST /api/notes", "PUT /api/notes/:id", "DELETE /api/notes/:id"]
        }
    });
});

// Tries to connect first, so a cold serverless start reports the real state
// instead of "disconnected". Still answers 200 if the database is down.
app.get("/api/health", async (req, res) => {
    try {
        await connectDB();
    } catch {
        // reported below as "disconnected"
    }
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    res.json({ status: "ok", database: states[mongoose.connection.readyState] || "unknown" });
});

// ----- Make sure the database is connected before any data route -----
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("Database connection failed:", error.message);
        res.status(503).json({ message: "The database is not reachable right now. Please try again in a moment." });
    }
});

// ----- API routes -----
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/notes", noteRoutes);

// ----- Errors -----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
