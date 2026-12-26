const router = require('express').Router();
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const { getProfile, setFollow } = require('../controllers/userController');

router.get('/:username', optionalAuth, getProfile);
router.put('/:username/follow', auth, setFollow);

module.exports = router;
