const mongoose = require("mongoose");
const httpError = require("../utils/httpError");

// Rejects ids that can't be MongoDB ObjectIds before they reach the database
function validateId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw httpError(400, "That id is not valid.");
    }
    next();
}

module.exports = validateId;
