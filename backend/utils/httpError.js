/** Error carrying an HTTP status; the error handler sends its message to the client. */
module.exports = (status, message) => Object.assign(new Error(message), { status });
