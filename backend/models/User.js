const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required."],
            trim: true,
            maxlength: [50, "Name can be at most 50 characters."]
        },
        email: {
            type: String,
            required: [true, "Email is required."],
            unique: true,
            lowercase: true,
            trim: true,
            match: [EMAIL_PATTERN, "Enter a valid email address."]
        },
        // Stored as a bcrypt hash, never as plain text.
        // select: false keeps it out of query results unless asked for.
        password: {
            type: String,
            required: [true, "Password is required."],
            minlength: [6, "Password must be at least 6 characters."],
            select: false
        }
    },
    { timestamps: true }
);

// Hash the password whenever it is set or changed
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.checkPassword = function (plain) {
    return bcrypt.compare(plain, this.password);
};

// What the API sends back for a user (no password, no __v)
userSchema.set("toJSON", {
    transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model("User", userSchema);
module.exports.EMAIL_PATTERN = EMAIL_PATTERN;
