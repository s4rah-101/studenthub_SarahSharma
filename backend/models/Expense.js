const mongoose = require("mongoose");

// Categories the app offers. Kept here so the API rejects anything else.
const CATEGORIES = ["Food", "Transport", "Study", "Rent", "Fun", "Other"];

// The shape of one expense document in the "expenses" collection
const expenseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            maxlength: [80, "Title can be at most 80 characters"]
        },
        amount: {
            type: Number,
            required: [true, "Amount is required"],
            min: [0.01, "Amount must be more than 0"],
            max: [10000000, "Amount is too large"]
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            enum: { values: CATEGORIES, message: "Category must be one of: " + CATEGORIES.join(", ") }
        },
        // The day the money was spent (defaults to now)
        date: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true } // adds createdAt and updatedAt
);

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = Expense;
module.exports.CATEGORIES = CATEGORIES;
