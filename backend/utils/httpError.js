// An Error that carries an HTTP status code, e.g. httpError(404, "Task not found.")
// Thrown from controllers and turned into a JSON response by the error handler.
function httpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

module.exports = httpError;
