const express = require('express');
const router = express.Router();
const bookmarkController = require('../controllers/bookmarkController');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, bookmarkController.getBookmarks);

module.exports = router;
