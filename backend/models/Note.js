const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        title: {
            type: String,
            trim: true,
            maxlength: [60, "A title can be at most 60 characters."],
            default: ""
        },
        body: {
            type: String,
            trim: true,
            maxlength: [1000, "A note can be at most 1000 characters."],
            default: ""
        }
    },
    { timestamps: true }
);

// A note needs at least a title or some text
noteSchema.pre("validate", function () {
    if (!this.title && !this.body) {
        this.invalidate("body", "Write a title or some text.");
    }
});

noteSchema.set("toJSON", {
    transform(doc, ret) {
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model("Note", noteSchema);
