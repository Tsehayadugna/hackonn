const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/challengeController');
const { requireAuth, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, challengeController.getAllChallenges);
router.get('/:id', optionalAuth, challengeController.getChallengeById);
router.post('/:id/submit', requireAuth, challengeController.submitChallenge);

module.exports = router;
