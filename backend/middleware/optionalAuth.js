const auth = require('./auth');

/** Sets req.user when a valid token is sent; otherwise carries on as a visitor. */
module.exports = (req, res, next) => {
  if (!req.headers.authorization) return next();
  auth(req, res, (err) => {
    if (err?.status === 401) {
      req.user = undefined;
      return next();
    }
    next(err);
  });
};
