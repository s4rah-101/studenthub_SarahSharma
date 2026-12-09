// Shared setup for the API tests: a separate test database and a test secret.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-only-for-tests";
process.env.MONGO_URI = process.env.MONGO_URI_TEST || "mongodb://127.0.0.1:27017/studenthub_test";

const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../app");
const connectDB = require("../config/db");

const api = () => request(app);

async function resetDatabase() {
    await connectDB();
    await mongoose.connection.dropDatabase();
}

async function closeDatabase() {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
}

// Creates a user and returns its token
async function signupUser(overrides = {}) {
    const body = { name: "Test Student", email: `student${Date.now()}${Math.random()}@example.com`, password: "secret123", ...overrides };
    const res = await api().post("/api/auth/signup").send(body);
    return { token: res.body.token, user: res.body.user, body };
}

module.exports = { api, resetDatabase, closeDatabase, signupUser };
