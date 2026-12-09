// 404 for routes that don't exist
function notFound(req, res) {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Every error thrown in a route ends up here and becomes a clear JSON message.
// Express 5 forwards errors from async handlers automatically.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    // Errors we created on purpose with httpError()
    if (err.status && err.status < 500) {
        return res.status(err.status).json({ message: err.message });
    }

    // Body is not valid JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "The request body is not valid JSON." });
    }

    // Mongoose schema rules (required, min, enum...)
    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map(e =>
            e.name === "CastError" ? `${e.path} is not valid.` : e.message
        );
        return res.status(400).json({ message: messages.join(" ") });
    }

    // A value of the wrong type, e.g. an id that isn't an ObjectId
    if (err.name === "CastError") {
        return res.status(400).json({ message: `${err.path} is not valid.` });
    }

    // Unique index broken (e.g. email already registered)
    if (err.code === 11000) {
        return res.status(409).json({ message: "This email is already in use. Please log in instead." });
    }

    console.error(err);
    res.status(500).json({ message: "Something went wrong. Please try again." });
}

module.exports = { notFound, errorHandler };
