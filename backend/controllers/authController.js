const User = require("../models/User");
const { EMAIL_PATTERN } = require("../models/User");
const httpError = require("../utils/httpError");
const { createToken } = require("../utils/token");

// Checks the fields before touching the database, so the user gets a
// clear message (400) instead of a database error
function checkCredentials({ email, password }) {
    if (typeof email !== "string" || !email.trim()) throw httpError(400, "Email is required.");
    if (!EMAIL_PATTERN.test(email.trim())) throw httpError(400, "Enter a valid email address.");
    if (typeof password !== "string" || !password) throw httpError(400, "Password is required.");
}

// POST /api/auth/signup   { name, email, password }
// 201 { token, user }  |  400 missing / invalid fields  |  409 email already used
async function signup(req, res) {
    const { name, email, password } = req.body ?? {};

    if (typeof name !== "string" || !name.trim()) throw httpError(400, "Name is required.");
    checkCredentials({ email, password });
    if (password.length < 6) throw httpError(400, "Password must be at least 6 characters.");

    const taken = await User.exists({ email: email.trim().toLowerCase() });
    if (taken) throw httpError(409, "This email is already in use. Please log in instead.");

    const user = await User.create({ name, email, password });
    res.status(201).json({ token: createToken(user._id), user });
}

// POST /api/auth/login   { email, password }
// 200 { token, user }  |  400 missing fields  |  404 no account  |  401 wrong password
async function login(req, res) {
    const { email, password } = req.body ?? {};
    checkCredentials({ email, password });

    // password has select: false, so ask for it explicitly
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user) throw httpError(404, "No account found with this email. Did you mean to sign up?");

    const correct = await user.checkPassword(password);
    if (!correct) throw httpError(401, "Incorrect password. Please try again.");

    res.json({ token: createToken(user._id), user });
}

// GET /api/auth/me   (protected)
// 200 { user } for a valid token; the auth middleware sends 401 otherwise
function me(req, res) {
    res.json({ user: req.user });
}

module.exports = { signup, login, me };
