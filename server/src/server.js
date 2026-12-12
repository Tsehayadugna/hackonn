const express = require('express');
const cors = require('cors');
const { PORT, NODE_ENV, CLIENT_URL } = require('./config/env');
const apiRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const prisma = require('./config/prisma');
const { ensureBootstrapped } = require('./config/bootstrap');

const app = express();

const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, '') : '');

const allowedOrigins = (CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

if (NODE_ENV !== 'production') {
  allowedOrigins.push(
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000'
  );
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }
    callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.disable('x-powered-by');

app.get('/', (req, res) => {
  res.json({
    name: 'HackOn REST API',
    version: '1.0.0',
    tagline: 'Run a Hackathon Anytime. With Anyone.',
    status: 'online',
    environment: NODE_ENV,
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      hackathons: '/api/hackathons',
      teams: '/api/teams',
      challenges: '/api/challenges',
      bookmarks: '/api/bookmarks'
    }
  });
});

app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`  HackOn Backend Server`);
  console.log(`  Environment : ${NODE_ENV}`);
  console.log(`  Port        : ${PORT}`);
  console.log(`  API Base    : http://localhost:${PORT}/api`);
  console.log(`  CORS Origin : ${CLIENT_URL}`);
  console.log(`========================================\n`);

  ensureBootstrapped()
    .then(() => {
      console.log('Database bootstrap check completed (builder@hackon.dev + AI challenges ready).');
    })
    .catch((err) => {
      console.warn('Database bootstrap deferred:', err.message);
    });
});

async function gracefulShutdown(signal) {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  setTimeout(() => {
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = { app, server };
