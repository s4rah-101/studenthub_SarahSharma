const jwt = require("jsonwebtoken");
const User = require("../models/User");
const httpError = require("../utils/httpError");

// Protects a route: the request must carry a valid token in the header
//   Authorization: Bearer <token>
// If it does, the logged-in user is available as req.user.
async function protect(req, res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
        throw httpError(401, "Please log in to continue.");
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        throw httpError(401, error.name === "TokenExpiredError"
            ? "Your session has expired. Please log in again."
            : "Your session is not valid. Please log in again.");
    }

    const user = await User.findById(payload.id);
    if (!user) {
        throw httpError(401, "This account no longer exists. Please sign up again.");
    }

    req.user = user;
    next();
}

module.exports = { protect };
