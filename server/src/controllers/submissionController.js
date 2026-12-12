const prisma = require('../config/prisma');

const submitProject = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const { title, description, repoUrl, liveDemoUrl, trackId, teamId } = req.body;

    if (!title || !repoUrl) {
      return res.status(400).json({
        success: false,
        message: 'Project title and repository URL (GitHub) are required.'
      });
    }

    const hackathon = await prisma.hackathon.findUnique({ where: { id: hackathonId } });
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found.' });
    }

    let validTrackId = null;
    if (trackId) {
      const trackExists = await prisma.track.findFirst({
        where: { id: trackId, hackathonId },
        select: { id: true }
      });
      if (trackExists) validTrackId = trackExists.id;
    }

    let validTeamId = null;
    if (teamId) {
      const teamExists = await prisma.team.findFirst({
        where: { id: teamId, hackathonId },
        select: { id: true }
      });
      if (teamExists) validTeamId = teamExists.id;
    }

    const submission = await prisma.projectSubmission.create({
      data: {
        hackathonId,
        userId: req.user.id,
        teamId: validTeamId,
        trackId: validTrackId,
        title: title.trim(),
        description: description || '',
        repoUrl: repoUrl.trim(),
        liveDemoUrl: liveDemoUrl ? liveDemoUrl.trim() : null
      },
      include: {
        user: { select: { id: true, name: true, handle: true } },
        track: true,
        team: true
      }
    });

    await prisma.profile.update({
      where: { userId: req.user.id },
      data: { xp: { increment: 250 } }
    });

    await prisma.activity.create({
      data: {
        userId: req.user.id,
        type: 'project_submission',
        title: `Submitted project '${submission.title}' to ${hackathon.title}`,
        xp: '+250 XP'
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Project submitted successfully!',
      submission
    });
  } catch (error) {
    next(error);
  }
};

const getHackathonSubmissions = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;

    const submissions = await prisma.projectSubmission.findMany({
      where: { hackathonId },
      include: {
        user: { select: { id: true, name: true, handle: true } },
        track: true,
        team: true
      },
      orderBy: { submittedAt: 'desc' }
    });

    return res.json({
      success: true,
      count: submissions.length,
      submissions
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitProject,
  getHackathonSubmissions
};
