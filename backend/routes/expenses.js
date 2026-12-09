const express = require("express");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");

const router = express.Router();

// GET /api/expenses
// Returns every expense, newest first, as a JSON array
router.get("/", async (req, res, next) => {
    try {
        const expenses = await Expense.find().sort({ date: -1, createdAt: -1 });
        res.json(expenses);
    } catch (error) {
        next(error);
    }
});

// POST /api/expenses
// Body: { "title": "Lunch", "amount": 120, "category": "Food", "date": "2026-07-01" (optional) }
// Saves the expense and returns the created record
router.post("/", async (req, res, next) => {
    try {
        const { title, amount, category, date } = req.body ?? {};

        const expense = await Expense.create({
            title,
            amount,
            category,
            ...(date ? { date } : {})
        });

        res.status(201).json(expense);
    } catch (error) {
        // Missing or wrong fields: tell the client what to fix
        if (error.name === "ValidationError" || error.name === "CastError") {
            const messages = error.errors
                ? Object.values(error.errors).map(e => e.name === "CastError" ? `${e.path} is not valid` : e.message)
                : [error.message];
            return res.status(400).json({ message: messages.join(". ") });
        }
        next(error);
    }
});

// DELETE /api/expenses/:id
// Removes one expense and returns a success message
router.delete("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "That is not a valid expense id." });
        }

        const deleted = await Expense.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ message: "Expense not found." });
        }

        res.json({ message: "Expense deleted", id });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
