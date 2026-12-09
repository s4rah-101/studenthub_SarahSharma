const mongoose = require("mongoose");

// An entry in the finance tracker: money coming in (income) or going out (expense)
const TYPES = ["income", "expense"];

// Categories depend on the type
const CATEGORIES = {
    expense: ["Food", "Transport", "Study", "Rent", "Shopping", "Fun", "Health", "Other"],
    income: ["Allowance", "Salary", "Scholarship", "Freelance", "Gift", "Other"]
};

const expenseSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        type: {
            type: String,
            enum: { values: TYPES, message: "Type must be income or expense." },
            default: "expense"
        },
        title: {
            type: String,
            required: [true, "Title is required."],
            trim: true,
            maxlength: [80, "Title can be at most 80 characters."]
        },
        amount: {
            type: Number,
            required: [true, "Amount is required."],
            min: [0.01, "Amount must be more than 0."],
            max: [10000000, "Amount is too large."]
        },
        category: {
            type: String,
            required: [true, "Category is required."],
            validate: {
                // The category has to belong to the entry's type
                validator(value) {
                    return (CATEGORIES[this.type] || []).includes(value);
                },
                message: props => `${props.value} is not a valid category for this type.`
            }
        },
        date: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

expenseSchema.set("toJSON", {
    transform(doc, ret) {
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model("Expense", expenseSchema);
module.exports.TYPES = TYPES;
module.exports.CATEGORIES = CATEGORIES;
