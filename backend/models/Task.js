const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        text: {
            type: String,
            required: [true, "Task text is required."],
            trim: true,
            maxlength: [200, "A task can be at most 200 characters."]
        },
        completed: {
            type: Boolean,
            default: false
        },
        // When it was ticked off (used for the streak on the Analytics page)
        completedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

taskSchema.set("toJSON", {
    transform(doc, ret) {
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model("Task", taskSchema);
