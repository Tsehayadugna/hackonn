const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || (isProduction && JWT_SECRET.includes('CHANGE_ME'))) {
  if (isProduction) {
    console.error('FATAL: JWT_SECRET is not set or is still the placeholder. Set a strong secret in .env');
    process.exit(1);
  } else {
    console.warn('WARNING: JWT_SECRET not set. Using insecure development default.');
  }
}

if (!process.env.DATABASE_URL) {
  if (isProduction) {
    console.error('FATAL: DATABASE_URL is not set. Configure your PostgreSQL connection in .env');
    process.exit(1);
  } else {
    console.warn('WARNING: DATABASE_URL not set. Database operations will fail until configured.');
  }
}

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: JWT_SECRET || 'hackon_insecure_dev_only_key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173'
};
