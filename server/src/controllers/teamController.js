const prisma = require('../config/prisma');

const createTeam = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const { name, projectIdea, maxMembers, seekingRoles } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Team name is required.' });
    }

    const hackathon = await prisma.hackathon.findUnique({ where: { id: hackathonId } });
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found.' });
    }

    if (hackathon.hackathonType === 'solo' || hackathon.teamSizeMax === 1) {
      return res.status(400).json({
        success: false,
        message: 'This hackathon is a solo challenge (1 participant per build). Teams are disabled.'
      });
    }

    const isRegistered = await prisma.hackathonRegistration.findUnique({
      where: {
        hackathonId_userId: { hackathonId, userId: req.user.id }
      }
    });

    if (!isRegistered) {
      await prisma.hackathonRegistration.create({
        data: {
          hackathonId,
          userId: req.user.id,
          role: 'Team Lead',
          teamPreference: 'have_squad'
        }
      });
    }

    const team = await prisma.team.create({
      data: {
        hackathonId,
        name: name.trim(),
        projectIdea: projectIdea || '',
        maxMembers: Number(maxMembers) || hackathon.teamSizeMax || 4,
        seekingRoles: Array.isArray(seekingRoles) ? seekingRoles : ['Developer', 'Designer'],
        leadId: req.user.id,
        members: {
          create: {
            userId: req.user.id,
            role: 'Lead'
          }
        }
      },
      include: {
        lead: { include: { profile: true } },
        members: { include: { user: { include: { profile: true } } } }
      }
    });

    await prisma.activity.create({
      data: {
        userId: req.user.id,
        type: 'team_create',
        title: `Created team '${team.name}' for ${hackathon.title}`,
        xp: '+150 XP'
      }
    });

    return res.status(201).json({
      success: true,
      message: `Team '${team.name}' created successfully!`,
      team
    });
  } catch (error) {
    next(error);
  }
};

const joinTeam = async (req, res, next) => {
  try {
    const { teamId } = req.params;

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: { members: true, hackathon: true }
    });

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.members.length >= team.maxMembers) {
      return res.status(400).json({ success: false, message: 'This team is already at full capacity.' });
    }

    const existingMember = team.members.find((m) => m.userId === req.user.id);
    if (existingMember) {
      return res.status(400).json({ success: false, message: 'You are already a member of this team.' });
    }

    const isRegistered = await prisma.hackathonRegistration.findUnique({
      where: {
        hackathonId_userId: { hackathonId: team.hackathonId, userId: req.user.id }
      }
    });

    if (!isRegistered) {
      await prisma.hackathonRegistration.create({
        data: {
          hackathonId: team.hackathonId,
          userId: req.user.id,
          role: 'Builder',
          teamPreference: 'have_squad'
        }
      });
    }

    const newMember = await prisma.teamMember.create({
      data: {
        teamId,
        userId: req.user.id,
        role: 'Member'
      },
      include: {
        user: { include: { profile: true } }
      }
    });

    return res.json({
      success: true,
      message: `Successfully joined ${team.name}!`,
      member: newMember
    });
  } catch (error) {
    next(error);
  }
};

const leaveTeam = async (req, res, next) => {
  try {
    const { teamId } = req.params;

    const member = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: { teamId, userId: req.user.id }
      }
    });

    if (!member) {
      return res.status(404).json({ success: false, message: 'You are not a member of this team.' });
    }

    await prisma.teamMember.delete({ where: { id: member.id } });

    return res.json({
      success: true,
      message: 'You have left the team.'
    });
  } catch (error) {
    next(error);
  }
};

const inviteMember = async (req, res, next) => {
  try {
    const { teamId } = req.params;
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: { members: true }
    });

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.leadId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the team leader can send invitations.' });
    }

    const invite = await prisma.teamInvite.create({
      data: {
        teamId,
        inviterId: req.user.id,
        inviteeEmail: email.toLowerCase().trim()
      }
    });

    return res.status(201).json({
      success: true,
      message: `Invitation sent to ${email}!`,
      invite
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTeam,
  joinTeam,
  leaveTeam,
  inviteMember
};
