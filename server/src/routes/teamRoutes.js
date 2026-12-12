const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const { requireAuth } = require('../middleware/auth');
const { validateFields } = require('../middleware/validate');

router.post('/:teamId/join', requireAuth, teamController.joinTeam);
router.post('/:teamId/leave', requireAuth, teamController.leaveTeam);
router.post('/:teamId/invite', requireAuth, validateFields(['email']), teamController.inviteMember);

module.exports = router;
