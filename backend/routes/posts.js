const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const upload = require('../middleware/upload');
const { getFeed, getPost, createPost, setLike, addComment, reportPost, sharePost } = require('../controllers/postController');

router.get('/', optionalAuth, getFeed); // public; a logged-in viewer also sees who they follow
router.get('/:id', optionalAuth, getPost);
router.post('/', auth, upload, createPost);
router.post('/:id/report', auth, reportPost);
// Sharing needs no account, so limit how fast the counter can be pushed up.
router.post('/:id/share', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60 }), sharePost);
router.put('/:id/like', auth, setLike);
router.post('/:id/comments', auth, addComment);

module.exports = router;
