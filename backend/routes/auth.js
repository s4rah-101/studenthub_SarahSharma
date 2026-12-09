const express = require("express");
const rateLimit = require("express-rate-limit");
const { signup, login, me } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Slow down password guessing: at most 20 attempts per 15 minutes per IP
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    message: { message: "Too many attempts. Please wait a few minutes and try again." }
});

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.get("/me", protect, me);

module.exports = router;
