/** Forwards rejected promises to Express's error handler (needed on Express 4 and harmless on 5). */
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
