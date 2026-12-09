// StudentHub backend: an Express server connected to MongoDB.
// Start it with `npm run dev` (restarts on changes) or `npm start`.

require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const expenseRoutes = require("./routes/expenses");

const app = express();
const PORT = process.env.PORT || 5000;

// Allow the React app (a different port / domain) to call this API
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map(origin => origin.trim());
app.use(cors({ origin: allowedOrigins }));

// Read JSON request bodies (req.body)
app.use(express.json());

// Quick check that the server is up
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// Expense Tracker REST API
app.use("/api/expenses", expenseRoutes);

// Unknown API routes
app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Anything that goes wrong in a route ends up here
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "The request body is not valid JSON." });
    }
    console.error(err);
    res.status(500).json({ message: "Something went wrong on the server." });
});

// Connect to the database first, then start listening
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
});
