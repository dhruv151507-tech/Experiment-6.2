// middleware/auth.js
// JWT auth middleware factory. Expects Authorization: Bearer <token>
// Usage: app.get('/account', auth(JWT_SECRET), handler)

const jwt = require('jsonwebtoken');

module.exports = function(jwtSecret) {
  return function (req, res, next) {
    const authHeader = req.header('authorization');
    if (!authHeader) return res.status(401).json({ error: 'missing authorization header' });
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'malformed authorization header' });
    const token = parts[1];
    try {
      const payload = jwt.verify(token, jwtSecret);
      req.user = payload; // { sub, username, iat, exp }
      next();
    } catch (err) {
      return res.status(401).json({ error: 'invalid or expired token' });
    }
  };
};
