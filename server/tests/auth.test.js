require('./setup');
const request = require('supertest');
const app = require('../src/app');
const { registerUser } = require('./helpers');

describe('Auth API (/api/v1/auth)', () => {
  it('registers a new user and sets auth cookie + returns token', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('alice@example.com');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.token).toBeDefined();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('rejects duplicate email registration with 409', async () => {
    await registerUser({ email: 'dup@example.com' });

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Second User',
      email: 'dup@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('validates registration payload and returns 400 on short password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('logs in with valid credentials and rejects invalid password', async () => {
    await registerUser({ email: 'login@example.com', password: 'Password123!' });

    const okRes = await request(app).post('/api/v1/auth/login').send({
      email: 'login@example.com',
      password: 'Password123!',
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.token).toBeDefined();

    const badRes = await request(app).post('/api/v1/auth/login').send({
      email: 'login@example.com',
      password: 'WrongPassword!',
    });
    expect(badRes.status).toBe(401);
  });

  it('protects /me route and returns current user when authenticated', async () => {
    const unauthRes = await request(app).get('/api/v1/auth/me');
    expect(unauthRes.status).toBe(401);

    const { token } = await registerUser({ email: 'me@example.com' });
    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('me@example.com');
  });
});
