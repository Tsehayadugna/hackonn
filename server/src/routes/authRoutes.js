const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { validateFields } = require('../middleware/validate');

router.post('/register', validateFields(['email', 'password', 'name']), authController.register);
router.post('/login', validateFields(['email', 'password']), authController.login);
router.get('/me', requireAuth, authController.getMe);
router.put('/profile', requireAuth, authController.updateProfile);

module.exports = router;
