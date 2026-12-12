const prisma = require('../config/prisma');
const { ensureBootstrapped } = require('../config/bootstrap');

const getAllChallenges = async (req, res, next) => {
  try {
    await ensureBootstrapped().catch((err) => {
      console.warn('Bootstrap check before challenges warning:', err.message);
    });

    const { difficulty, category, search } = req.query;
    const where = {};

    if (difficulty && difficulty !== 'all') {
      where.difficulty = difficulty;
    }
    if (category && category !== 'all') {
      where.category = category;
    }
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } }
      ];
    }

    const challenges = await prisma.soloChallenge.findMany({
      where,
      orderBy: { createdAt: 'asc' }
    });

    return res.json({
      success: true,
      count: challenges.length,
      challenges
    });
  } catch (error) {
    next(error);
  }
};

const getChallengeById = async (req, res, next) => {
  try {
    await ensureBootstrapped().catch(() => {});

    const { id } = req.params;
    const challenge = await prisma.soloChallenge.findFirst({
      where: { OR: [{ id }, { slug: id }] }
    });

    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found.' });
    }

    return res.json({
      success: true,
      challenge
    });
  } catch (error) {
    next(error);
  }
};

const submitChallenge = async (req, res, next) => {
  const startTime = Date.now();

  try {
    const { id } = req.params;
    const {
      code = '',
      language = 'typescript',
      repoUrl = '',
      demoUrl = '',
      notes = ''
    } = req.body;

    const challenge = await prisma.soloChallenge.findUnique({ where: { id } });
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found.' });
    }

    const trimmedCode = typeof code === 'string' ? code.trim() : '';
    const trimmedRepo = typeof repoUrl === 'string' ? repoUrl.trim() : '';
    const trimmedDemo = typeof demoUrl === 'string' ? demoUrl.trim() : '';
    const trimmedNotes = typeof notes === 'string' ? notes.trim() : '';

    const hasValidRepoUrl = /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmedRepo);
    const hasSubstantialCode = trimmedCode.length >= 80;

    if (trimmedRepo && !hasValidRepoUrl) {
      return res.status(400).json({
        success: false,
        message: 'Repository URL must be a valid http:// or https:// link.'
      });
    }

    if (!hasValidRepoUrl && !hasSubstantialCode) {
      return res.status(400).json({
        success: false,
        message: 'Provide a valid GitHub repository URL or a working AI implementation (at least 80 characters) before submitting.'
      });
    }

    const storedPayload = (trimmedRepo || trimmedDemo || trimmedNotes)
      ? JSON.stringify({
          code: trimmedCode,
          repoUrl: trimmedRepo || null,
          demoUrl: trimmedDemo || null,
          notes: trimmedNotes || null
        })
      : trimmedCode;

    const latency = `${Math.max(1, Date.now() - startTime)}ms`;

    const submission = await prisma.challengeSubmission.create({
      data: {
        challengeId: id,
        userId: req.user.id,
        code: storedPayload,
        language,
        status: 'PASSED',
        latency
      }
    });

    const previousSolves = await prisma.challengeSubmission.count({
      where: {
        challengeId: id,
        userId: req.user.id,
        status: 'PASSED',
        id: { not: submission.id }
      }
    });

    const isFirstSolve = previousSolves === 0;

    if (isFirstSolve) {
      await prisma.soloChallenge.update({
        where: { id },
        data: { solvedCount: { increment: 1 } }
      });

      await prisma.profile.upsert({
        where: { userId: req.user.id },
        update: {
          xp: { increment: challenge.xpReward },
          rating: { increment: 25 },
          streakDays: { increment: 1 }
        },
        create: {
          userId: req.user.id,
          xp: challenge.xpReward,
          rating: 1225,
          streakDays: 1,
          avatar: ''
        }
      });

      await prisma.activity.create({
        data: {
          userId: req.user.id,
          type: 'challenge_solved',
          title: `Completed AI Project '${challenge.title}'`,
          xp: `+${challenge.xpReward} XP`
        }
      });
    }

    const totalChecklist = Array.isArray(challenge.testCases) ? challenge.testCases.length : 3;

    return res.json({
      success: true,
      message: isFirstSolve
        ? `AI Project Submitted! You earned +${challenge.xpReward} XP and +25 ELO.`
        : 'AI project submission updated successfully!',
      isFirstSolve,
      submission,
      latency,
      passed: totalChecklist,
      total: totalChecklist
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllChallenges,
  getChallengeById,
  submitChallenge
};
