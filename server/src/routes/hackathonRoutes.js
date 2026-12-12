const express = require('express');
const router = express.Router();
const hackathonController = require('../controllers/hackathonController');
const teamController = require('../controllers/teamController');
const submissionController = require('../controllers/submissionController');
const bookmarkController = require('../controllers/bookmarkController');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { validateFields } = require('../middleware/validate');

router.get('/', optionalAuth, hackathonController.getAllHackathons);
router.get('/:id', optionalAuth, hackathonController.getHackathonById);

router.post('/', requireAuth, validateFields(['title', 'tagline']), hackathonController.createHackathon);
router.put('/:id', requireAuth, hackathonController.updateHackathon);
router.delete('/:id', requireAuth, hackathonController.deleteHackathon);

router.post('/:id/join', requireAuth, hackathonController.joinHackathon);
router.post('/:id/leave', requireAuth, hackathonController.leaveHackathon);

router.post('/:hackathonId/bookmark', requireAuth, bookmarkController.toggleBookmark);
router.post('/:hackathonId/teams', requireAuth, validateFields(['name']), teamController.createTeam);

router.post('/:hackathonId/submit', requireAuth, validateFields(['title', 'repoUrl']), submissionController.submitProject);
router.get('/:hackathonId/submissions', submissionController.getHackathonSubmissions);

module.exports = router;
