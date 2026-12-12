const bcrypt = require('bcryptjs');
const prisma = require('./prisma');
const {
  LEGACY_DSA_SLUGS,
  LEGACY_FAKE_HACKATHON_SLUGS,
  AI_PROJECT_CHALLENGES
} = require('../data/aiChallenges');

let bootstrapPromise = null;

async function runBootstrap({ resetDemoPassword = false } = {}) {
  await prisma.$executeRawUnsafe(
    'ALTER TABLE "Hackathon" ADD COLUMN IF NOT EXISTS "hackathonType" TEXT NOT NULL DEFAULT \'bring_your_own\';'
  ).catch(() => {});
  await prisma.$executeRawUnsafe(
    'ALTER TABLE "Hackathon" ADD COLUMN IF NOT EXISTS "problemStatement" TEXT;'
  ).catch(() => {});

  await prisma.soloChallenge.deleteMany({
    where: { slug: { in: LEGACY_DSA_SLUGS } }
  });

  await prisma.hackathon.deleteMany({
    where: { slug: { in: LEGACY_FAKE_HACKATHON_SLUGS } }
  });

  const demoEmail = 'builder@hackon.dev';
  const existingUser = await prisma.user.findUnique({
    where: { email: demoEmail },
    include: { profile: true }
  });

  if (!existingUser) {
    const passwordHash = await bcrypt.hash('password123', 10);
    const handleTaken = await prisma.user.findUnique({ where: { handle: 'arivera' } });
    const handle = handleTaken ? `arivera-${Math.floor(Math.random() * 1000)}` : 'arivera';

    await prisma.user.create({
      data: {
        email: demoEmail,
        passwordHash,
        name: 'Alex Rivera',
        handle,
        role: 'USER',
        profile: {
          create: {
            title: 'Full-Stack & AI Builder',
            affiliation: 'Independent Developer',
            location: 'Global',
            bio: 'Building real-world AI projects and collaborating on HackOn.',
            avatar: '',
            availableForTeams: true,
            lookingForRoles: ['Full-Stack Developer', 'AI Engineer'],
            skills: [
              { name: 'React & TypeScript', level: 88 },
              { name: 'Node.js & Express', level: 84 },
              { name: 'AI / LLM Integration', level: 82 }
            ],
            xp: 0,
            rating: 1200,
            streakDays: 0,
            hackathonsWon: 0
          }
        }
      }
    });
  } else {
    if (!existingUser.profile) {
      await prisma.profile.create({
        data: {
          userId: existingUser.id,
          title: 'Full-Stack & AI Builder',
          affiliation: 'Independent Developer',
          location: 'Global',
          bio: 'Building real-world AI projects and collaborating on HackOn.',
          avatar: ''
        }
      });
    } else {
      await prisma.profile.update({
        where: { userId: existingUser.id },
        data: { avatar: '' }
      });
    }

    if (resetDemoPassword) {
      const passwordHash = await bcrypt.hash('password123', 10);
      await prisma.user.update({
        where: { id: existingUser.id },
        data: { passwordHash }
      });
    }
  }

  for (const challenge of AI_PROJECT_CHALLENGES) {
    await prisma.soloChallenge.upsert({
      where: { slug: challenge.slug },
      update: {
        title: challenge.title,
        description: challenge.description,
        difficulty: challenge.difficulty,
        category: challenge.category,
        xpReward: challenge.xpReward,
        timeLimitMinutes: challenge.timeLimitMinutes,
        acceptanceRate: challenge.acceptanceRate,
        starterCodes: challenge.starterCodes,
        testCases: challenge.testCases,
        constraints: challenge.constraints,
        examples: challenge.examples
      },
      create: challenge
    });
  }
}

function ensureBootstrapped() {
  if (!bootstrapPromise) {
    bootstrapPromise = runBootstrap().catch((err) => {
      bootstrapPromise = null;
      throw err;
    });
  }
  return bootstrapPromise;
}

module.exports = {
  runBootstrap,
  ensureBootstrapped
};
