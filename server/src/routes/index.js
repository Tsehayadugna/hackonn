const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const hackathonRoutes = require('./hackathonRoutes');
const teamRoutes = require('./teamRoutes');
const challengeRoutes = require('./challengeRoutes');
const bookmarkRoutes = require('./bookmarkRoutes');

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'HackOn API', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/hackathons', hackathonRoutes);
router.use('/teams', teamRoutes);
router.use('/challenges', challengeRoutes);
router.use('/bookmarks', bookmarkRoutes);

module.exports = router;
