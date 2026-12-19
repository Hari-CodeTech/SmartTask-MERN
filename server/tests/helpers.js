const request = require('supertest');
const app = require('../src/app');

const registerUser = async (overrides = {}) => {
  const payload = {
    name: 'Test User',
    email: `user_${Date.now()}_${Math.random().toString(16).slice(2)}@example.com`,
    password: 'Password123!',
    ...overrides,
  };

  const res = await request(app).post('/api/v1/auth/register').send(payload);
  return {
    res,
    payload,
    token: res.body?.data?.token,
    user: res.body?.data?.user,
  };
};

module.exports = { registerUser };
