const { PrismaClient } = require('@prisma/client');
const { NODE_ENV } = require('./env');

const prisma = new PrismaClient({
  log: NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error']
});

module.exports = prisma;
