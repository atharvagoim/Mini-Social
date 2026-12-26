const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { signup, login, demo, me, setAvatar, removeAvatar } = require('../controllers/authController');

// Slows down password guessing.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  message: { message: 'Too many attempts, try again later' },
});

router.post('/signup', limiter, signup);
router.post('/login', limiter, login);
router.post('/demo', limiter, demo);
router.get('/me', auth, me);
router.put('/me/avatar', auth, upload.avatar, setAvatar);
router.delete('/me/avatar', auth, removeAvatar);

module.exports = router;
