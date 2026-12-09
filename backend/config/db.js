const mongoose = require("mongoose");

// Connects to MongoDB using the connection string from .env (MONGO_URI).
// The string is never written in the code, so passwords stay out of GitHub.
async function connectDB() {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        console.error("MONGO_URI is missing. Copy backend/.env.example to backend/.env and add your connection string.");
        process.exit(1);
    }

    try {
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);
    } catch (error) {
        console.error("Could not connect to MongoDB:", error.message);
        process.exit(1);
    }
}

module.exports = connectDB;
