const mongoose = require("mongoose");

// One connection, shared by every request.
// On Vercel each serverless function instance keeps this cached promise,
// so warm requests reuse the open connection instead of reconnecting.
let connection = null;

function connectDB() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        return Promise.reject(new Error("MONGO_URI is not set. Add it to backend/.env (see .env.example)."));
    }

    if (!connection) {
        connection = mongoose
            .connect(uri, { serverSelectionTimeoutMS: 8000 })
            .then(conn => {
                console.log(`MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);
                return conn;
            })
            .catch(error => {
                connection = null; // let the next request try again
                throw error;
            });
    }
    return connection;
}

module.exports = connectDB;
