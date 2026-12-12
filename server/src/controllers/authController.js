const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const { ensureBootstrapped } = require('../config/bootstrap');

const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

const computeTier = (xp = 0) => {
  if (xp >= 2000) return 'Architect';
  if (xp >= 800) return 'Senior Builder';
  if (xp >= 200) return 'Active Builder';
  return 'Builder';
};

const userIncludes = {
  profile: true,
  registrations: true,
  challengeSubmissions: true,
  bookmarks: true,
  teamMembers: {
    include: {
      team: {
        include: {
          hackathon: { select: { id: true, title: true } },
          members: { select: { id: true } }
        }
      }
    }
  },
  activities: {
    orderBy: { createdAt: 'desc' },
    take: 15
  }
};

const formatUserData = (user) => {
  const profile = user.profile || {};
  const xp = profile.xp || 0;
  const solvedChallengeIds = Array.from(
    new Set(
      (user.challengeSubmissions || [])
        .filter((s) => s.status === 'PASSED')
        .map((s) => s.challengeId)
    )
  );

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    handle: user.handle,
    role: user.role,
    title: profile.title || 'Software Engineer',
    affiliation: profile.affiliation || 'Independent Developer',
    location: profile.location || 'Global',
    bio: profile.bio || '',
    avatar: profile.avatar && !profile.avatar.includes('photo-1535713875002') ? profile.avatar : '',
    availableForTeams: profile.availableForTeams ?? true,
    lookingForRoles: profile.lookingForRoles || [],
    skills: profile.skills || [],
    xp,
    tier: computeTier(xp),
    globalRank: '-',
    rating: profile.rating || 1200,
    streakDays: profile.streakDays || 0,
    hackathonsWon: profile.hackathonsWon || 0,
    hackathonsParticipated: (user.registrations || []).length,
    challengesSolved: solvedChallengeIds.length,
    socials: {
      github: profile.github || '',
      twitter: profile.twitter || '',
      linkedin: profile.linkedin || ''
    },
    registeredHackathons: (user.registrations || []).map((r) => r.hackathonId),
    solvedChallengeIds,
    bookmarkedIds: (user.bookmarks || []).map((b) => b.hackathonId),
    squadMemberships: (user.teamMembers || []).map((tm) => ({
      teamId: tm.teamId,
      teamName: tm.team?.name || 'Team',
      hackathonId: tm.team?.hackathonId,
      hackathonTitle: tm.team?.hackathon?.title || 'Hackathon',
      role: tm.role || 'Member',
      membersCount: tm.team?.members?.length || 1
    })),
    badges: [],
    contributionHeatmap: Array(28).fill(0),
    recentActivity: (user.activities || []).map((a) => ({
      id: a.id,
      type: a.type,
      title: a.title,
      xp: a.xp,
      time: a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'Recently'
    }))
  };
};

const register = async (req, res, next) => {
  try {
    const { email, password, name, handle, title, affiliation, bio } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const rawHandle = handle || name.toLowerCase().replace(/[^a-z0-9]/g, '') + Math.floor(Math.random() * 1000);
    const cleanHandle = rawHandle.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '') || `builder${Date.now()}`;

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: normalizedEmail }, { handle: cleanHandle }]
      }
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: existing.email === normalizedEmail
          ? 'An account with this email already exists.'
          : 'This handle is already taken. Please choose another.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name: name.trim(),
        handle: cleanHandle,
        profile: {
          create: {
            title: title || 'Software Engineer',
            affiliation: affiliation || 'Independent Developer',
            bio: bio || 'Welcome to HackOn! Building real projects with AI and community.',
            avatar: '',
            skills: []
          }
        },
        activities: {
          create: {
            type: 'account_created',
            title: 'Joined HackOn platform',
            xp: '+50 XP'
          }
        }
      },
      include: userIncludes
    });

    const token = generateToken(user.id);

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to HackOn.',
      token,
      user: formatUserData(user)
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    await ensureBootstrapped().catch((err) => {
      console.warn('Bootstrap check before login warning:', err.message);
    });

    const normalizedEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: userIncludes
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user.id);

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: formatUserData(user)
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: userIncludes
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({
      success: true,
      user: formatUserData(user)
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      title,
      affiliation,
      location,
      bio,
      availableForTeams,
      lookingForRoles,
      skills,
      github,
      twitter,
      linkedin
    } = req.body;

    if (name) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { name: name.trim() }
      });
    }

    await prisma.profile.upsert({
      where: { userId: req.user.id },
      update: {
        ...(title !== undefined && { title }),
        ...(affiliation !== undefined && { affiliation }),
        ...(location !== undefined && { location }),
        ...(bio !== undefined && { bio }),
        ...(availableForTeams !== undefined && { availableForTeams }),
        ...(lookingForRoles !== undefined && { lookingForRoles }),
        ...(skills !== undefined && { skills }),
        ...(github !== undefined && { github }),
        ...(twitter !== undefined && { twitter }),
        ...(linkedin !== undefined && { linkedin })
      },
      create: {
        userId: req.user.id,
        title,
        affiliation,
        location,
        bio,
        avatar: '',
        availableForTeams: availableForTeams ?? true,
        lookingForRoles: lookingForRoles || [],
        skills: skills || [],
        github,
        twitter,
        linkedin
      }
    });

    const updatedUser = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: userIncludes
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: formatUserData(updatedUser)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  formatUserData
};
