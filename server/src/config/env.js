const dotenv = require('dotenv');

dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';

const getRequiredEnv = (key, testFallback) => {
  const value = process.env[key];
  if (value) return value;
  if (NODE_ENV === 'test' && testFallback) return testFallback;
  throw new Error(`Missing required environment variable: ${key}`);
};

const env = {
  NODE_ENV,
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: getRequiredEnv('MONGO_URI', 'mongodb://127.0.0.1:27017/smarttask_test'),
  JWT_SECRET: getRequiredEnv('JWT_SECRET', 'test_jwt_secret_key_for_smarttask_suite'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  isProd: NODE_ENV === 'production',
  isTest: NODE_ENV === 'test',
};

module.exports = env;
