const prisma = require('../config/prisma');
const { ensureBootstrapped } = require('../config/bootstrap');

const VALID_HACKATHON_TYPES = ['bring_your_own', 'organizer_problem', 'solo'];

const formatHackathon = (h) => {
  return {
    id: h.id,
    title: h.title,
    slug: h.slug,
    tagline: h.tagline,
    description: h.description,
    banner: h.banner,
    format: h.format,
    location: h.location,
    status: h.status,
    hackathonType: h.hackathonType || 'bring_your_own',
    problemStatement: h.problemStatement || '',
    totalPrize: h.totalPrize || 0,
    teamSizeMax: h.teamSizeMax || 4,
    featured: h.featured,
    tags: h.tags || [],
    organizer: {
      id: h.organizerId,
      name: h.organizerName || 'Community Organizer',
      type: h.organizerType || 'University Club',
      avatar: h.organizerAvatar && !h.organizerAvatar.includes('photo-1534528741775') ? h.organizerAvatar : '',
      verified: h.verified ?? true
    },
    rules: h.rules || [],
    judgingCriteria: h.judgingCriteria || [],
    timeline: h.timeline || [],
    startDate: h.startDate,
    endDate: h.endDate,
    registrationDeadline: h.registrationDeadline,
    participantsCount: h._count?.registrations || h.registrations?.length || 0,
    teamsCount: h._count?.teams || h.teams?.length || 0,
    tracks: (h.tracks || []).map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description || '',
      prize: t.prize || 0
    })),
    squads: (h.teams || []).map((team) => ({
      id: team.id,
      name: team.name,
      lead: team.lead?.name || 'Team Lead',
      leadAvatar: team.lead?.profile?.avatar && !team.lead.profile.avatar.includes('photo-1534528741775') ? team.lead.profile.avatar : '',
      membersCount: (team.members?.length || 0) + 1,
      maxMembers: team.maxMembers || 4,
      seekingRoles: team.seekingRoles || [],
      projectIdea: team.projectIdea || ''
    })),
    submissions: (h.submissions || []).map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      repoUrl: s.repoUrl,
      liveDemoUrl: s.liveDemoUrl,
      submittedBy: s.user?.name,
      submittedAt: s.submittedAt
    }))
  };
};

const getAllHackathons = async (req, res, next) => {
  try {
    await ensureBootstrapped().catch(() => {});

    const { status, type, tag, search, sort } = req.query;
    const where = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (type && type !== 'all' && VALID_HACKATHON_TYPES.includes(type)) {
      where.hackathonType = type;
    }

    if (tag && tag !== 'all') {
      where.tags = { has: tag };
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { tagline: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { organizerName: { contains: q, mode: 'insensitive' } }
      ];
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'ending_soon') {
      orderBy = { endDate: 'asc' };
    }

    const hackathons = await prisma.hackathon.findMany({
      where,
      orderBy,
      include: {
        tracks: true,
        registrations: { select: { id: true, userId: true } },
        teams: {
          include: {
            lead: { include: { profile: true } },
            members: true
          }
        },
        _count: {
          select: { registrations: true, teams: true }
        }
      }
    });

    return res.json({
      success: true,
      count: hackathons.length,
      hackathons: hackathons.map(formatHackathon)
    });
  } catch (error) {
    next(error);
  }
};

const getHackathonById = async (req, res, next) => {
  try {
    await ensureBootstrapped().catch(() => {});

    const { id } = req.params;

    const hackathon = await prisma.hackathon.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        tracks: true,
        registrations: { select: { id: true, userId: true, role: true } },
        teams: {
          include: {
            lead: { include: { profile: true } },
            members: { include: { user: { include: { profile: true } } } }
          }
        },
        submissions: {
          include: {
            user: { select: { id: true, name: true, handle: true } },
            team: true,
            track: true
          }
        },
        _count: {
          select: { registrations: true, teams: true, submissions: true }
        }
      }
    });

    if (!hackathon) {
      return res.status(404).json({
        success: false,
        message: 'Hackathon not found.'
      });
    }

    return res.json({
      success: true,
      hackathon: formatHackathon(hackathon)
    });
  } catch (error) {
    next(error);
  }
};

const createHackathon = async (req, res, next) => {
  try {
    await ensureBootstrapped().catch(() => {});

    const {
      title,
      tagline,
      description,
      banner,
      format,
      location,
      hackathonType,
      problemStatement,
      totalPrize,
      teamSizeMax,
      tags,
      tracks,
      rules,
      judgingCriteria,
      timeline,
      startDate,
      endDate,
      registrationDeadline,
      organizerName,
      organizerType,
      organizerAvatar
    } = req.body;

    if (!title || !tagline) {
      return res.status(400).json({
        success: false,
        message: 'Title and tagline are required.'
      });
    }

    const resolvedType = VALID_HACKATHON_TYPES.includes(hackathonType)
      ? hackathonType
      : 'bring_your_own';
    const trimmedProblem = typeof problemStatement === 'string' ? problemStatement.trim() : '';

    if (resolvedType === 'organizer_problem' && !trimmedProblem) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a problem statement for an Organizer-Given Problem hackathon.'
      });
    }

    const resolvedTeamSizeMax = resolvedType === 'solo' ? 1 : (Number(teamSizeMax) || 4);

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Math.floor(Math.random() * 10000)}`;

    const resolvedOrganizerName = organizerName || req.body.organizer?.name || req.user.name;
    const resolvedOrganizerType = organizerType || req.body.organizer?.type || 'University Club';
    const resolvedOrganizerAvatar = organizerAvatar || req.body.organizer?.avatar || req.user.profile?.avatar || '';

    const parsedStart = startDate ? new Date(startDate) : new Date();
    const parsedEnd = endDate ? new Date(endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const parsedRegDeadline = registrationDeadline ? new Date(registrationDeadline) : new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    const now = Date.now();
    let computedStatus = 'upcoming';
    if (req.body.status && ['upcoming', 'live', 'past'].includes(req.body.status)) {
      computedStatus = req.body.status;
    } else if (!Number.isNaN(parsedEnd.getTime()) && parsedEnd.getTime() < now) {
      computedStatus = 'past';
    } else if (!Number.isNaN(parsedStart.getTime()) && parsedStart.getTime() <= now) {
      computedStatus = 'live';
    }

    const hackathon = await prisma.hackathon.create({
      data: {
        title,
        slug,
        tagline,
        description: description || tagline,
        banner: banner || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
        format: format === 'In-Person' ? 'InPerson' : format === 'Hybrid' ? 'Hybrid' : 'Virtual',
        location: location || 'Online',
        status: computedStatus,
        hackathonType: resolvedType,
        problemStatement: trimmedProblem || null,
        totalPrize: Number(totalPrize) || 0,
        teamSizeMax: resolvedTeamSizeMax,
        tags: Array.isArray(tags) && tags.length > 0 ? tags : ['General', 'Community'],
        organizerId: req.user.id,
        organizerName: resolvedOrganizerName,
        organizerType: resolvedOrganizerType,
        organizerAvatar: resolvedOrganizerAvatar,
        verified: true,
        rules: Array.isArray(rules) ? rules : ['Adhere to fair play and community guidelines.'],
        judgingCriteria: judgingCriteria || [
          { title: 'Technical Execution', weight: 40, description: 'Code architecture and robustness.' },
          { title: 'Creativity & Impact', weight: 35, description: 'Originality of the solution.' },
          { title: 'Documentation & Demo', weight: 25, description: 'Clarity and usability.' }
        ],
        timeline: timeline || [
          { date: 'Kickoff', time: '10:00 AM', title: 'Start building projects', completed: false },
          { date: 'Check-in', time: '04:00 PM', title: 'Team sync and idea sharing', completed: false },
          { date: 'Wrap-up', time: '08:00 PM', title: 'Project showcase and submissions', completed: false }
        ],
        startDate: Number.isNaN(parsedStart.getTime()) ? new Date() : parsedStart,
        endDate: Number.isNaN(parsedEnd.getTime()) ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) : parsedEnd,
        registrationDeadline: Number.isNaN(parsedRegDeadline.getTime()) ? new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) : parsedRegDeadline,
        tracks: {
          create: (Array.isArray(tracks) && tracks.length > 0 ? tracks : [{ name: 'General Track', description: 'Open innovation track', prize: 0 }]).map((t) => ({
            name: t.name,
            description: t.description || '',
            prize: Number(t.prize) || 0
          }))
        },
        registrations: {
          create: {
            userId: req.user.id,
            role: 'Organizer',
            teamPreference: 'strictly_solo'
          }
        }
      },
      include: {
        tracks: true,
        registrations: true,
        teams: true,
        _count: { select: { registrations: true, teams: true } }
      }
    });

    await prisma.profile.update({
      where: { userId: req.user.id },
      data: { xp: { increment: 300 } }
    });

    await prisma.activity.create({
      data: {
        userId: req.user.id,
        type: 'hackathon_create',
        title: `Organized and published '${hackathon.title}'`,
        xp: '+300 XP'
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Hackathon published successfully!',
      hackathon: formatHackathon(hackathon)
    });
  } catch (error) {
    next(error);
  }
};

const updateHackathon = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.hackathon.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Hackathon not found.' });
    }

    if (existing.organizerId && existing.organizerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Only the organizer can update this hackathon.'
      });
    }

    const {
      title,
      tagline,
      description,
      banner,
      format,
      location,
      hackathonType,
      problemStatement,
      totalPrize,
      teamSizeMax,
      tags,
      rules,
      judgingCriteria,
      timeline,
      startDate,
      endDate,
      registrationDeadline,
      status
    } = req.body;

    const updated = await prisma.hackathon.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(tagline && { tagline }),
        ...(description && { description }),
        ...(banner && { banner }),
        ...(format && { format: format === 'In-Person' ? 'InPerson' : format === 'Hybrid' ? 'Hybrid' : 'Virtual' }),
        ...(location !== undefined && { location }),
        ...(hackathonType && VALID_HACKATHON_TYPES.includes(hackathonType) && { hackathonType }),
        ...(problemStatement !== undefined && { problemStatement: problemStatement || null }),
        ...(totalPrize !== undefined && { totalPrize: Number(totalPrize) }),
        ...(teamSizeMax !== undefined && { teamSizeMax: Number(teamSizeMax) }),
        ...(tags && { tags }),
        ...(rules && { rules }),
        ...(judgingCriteria && { judgingCriteria }),
        ...(timeline && { timeline }),
        ...(status && { status }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(registrationDeadline && { registrationDeadline: new Date(registrationDeadline) })
      },
      include: {
        tracks: true,
        registrations: true,
        teams: true,
        _count: { select: { registrations: true, teams: true } }
      }
    });

    return res.json({
      success: true,
      message: 'Hackathon updated successfully.',
      hackathon: formatHackathon(updated)
    });
  } catch (error) {
    next(error);
  }
};

const deleteHackathon = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.hackathon.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Hackathon not found.' });
    }

    if (existing.organizerId && existing.organizerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Only the organizer or an admin can delete this hackathon.'
      });
    }

    await prisma.hackathon.delete({ where: { id } });

    return res.json({
      success: true,
      message: 'Hackathon deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

const joinHackathon = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, trackId, teamPreference } = req.body;

    const hackathon = await prisma.hackathon.findUnique({ where: { id } });
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found.' });
    }

    const existing = await prisma.hackathonRegistration.findUnique({
      where: {
        hackathonId_userId: {
          hackathonId: id,
          userId: req.user.id
        }
      }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this hackathon.'
      });
    }

    let validTrackId = null;
    if (trackId) {
      const trackExists = await prisma.track.findFirst({
        where: { id: trackId, hackathonId: id },
        select: { id: true }
      });
      if (trackExists) validTrackId = trackExists.id;
    }

    const registration = await prisma.hackathonRegistration.create({
      data: {
        hackathonId: id,
        userId: req.user.id,
        role: role || 'Builder',
        trackId: validTrackId,
        teamPreference: teamPreference || 'solo_looking'
      }
    });

    await prisma.profile.update({
      where: { userId: req.user.id },
      data: { xp: { increment: 100 } }
    });

    await prisma.activity.create({
      data: {
        userId: req.user.id,
        type: 'hackathon_join',
        title: `Joined '${hackathon.title}' as a ${role || 'Builder'}`,
        xp: '+100 XP'
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Registration confirmed! Welcome to the hackathon.',
      registration
    });
  } catch (error) {
    next(error);
  }
};

const leaveHackathon = async (req, res, next) => {
  try {
    const { id } = req.params;

    const registration = await prisma.hackathonRegistration.findUnique({
      where: {
        hackathonId_userId: {
          hackathonId: id,
          userId: req.user.id
        }
      }
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered for this hackathon.'
      });
    }

    await prisma.hackathonRegistration.delete({
      where: { id: registration.id }
    });

    return res.json({
      success: true,
      message: 'You have left the hackathon.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllHackathons,
  getHackathonById,
  createHackathon,
  updateHackathon,
  deleteHackathon,
  joinHackathon,
  leaveHackathon
};
