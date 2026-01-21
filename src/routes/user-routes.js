const router = require('express').Router();
const { logIn, register, googleAuth, profile } = require('../controllers/user-controllers');
const authenticateUser = require('../middlewares/firebase-auth');

router.post('/login', logIn);
router.post('/register', register);
router.post('/google-auth', googleAuth);
router.get('/profile', authenticateUser, profile);

module.exports = router;