const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = require('../src/config/prisma');
const { runBootstrap } = require('../src/config/bootstrap');
const { AI_PROJECT_CHALLENGES } = require('../src/data/aiChallenges');

async function main() {
  console.log('Starting HackOn database seed...');
  await runBootstrap({ resetDemoPassword: true });
  console.log('Ensured builder@hackon.dev account is active.');
  console.log(`Seeded ${AI_PROJECT_CHALLENGES.length} Solo AI Project Challenges.`);
  console.log('Seed complete! (No fake/mimic hackathons created.)');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
