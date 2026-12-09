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

const app = express();

// ----- Security and parsing -----
app.use(helmet());

// Only the StudentHub frontend(s) may call this API from a browser.
// CLIENT_ORIGIN is a comma-separated list, e.g.
//   https://studenthub-sarah.vercel.app,http://localhost:5173
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map(origin => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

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
        }
    });
});

app.get("/api/health", (req, res) => {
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

// ----- Errors -----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
