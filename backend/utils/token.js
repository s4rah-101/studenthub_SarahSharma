const jwt = require("jsonwebtoken");

// Creates the JWT sent to the browser after signup / login.
// It only holds the user's id; the signature (made with JWT_SECRET)
// means nobody can change it without the server noticing.
function createToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    });
}

module.exports = { createToken };
