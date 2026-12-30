import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';

const app = createApp();

const validUser = {
  name: 'Shivansh Singh',
  email: 'shivansh@example.com',
  password: 'Password123',
  targetRole: 'Software Developer Intern',
};

describe('Authentication API', () => {
  it('registers a new user, hashes password, sets HttpOnly cookie, and hides password hash', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(validUser.email);
    expect(res.body.data.user.password).toBeUndefined();

    const setCookies = res.headers['set-cookie'] || [];
    expect(setCookies.some((cookie) => cookie.includes('careertrack_token='))).toBe(true);
    expect(setCookies.some((cookie) => cookie.includes('HttpOnly'))).toBe(true);

    const dbUser = await User.findOne({ email: validUser.email }).select('+password');
    expect(dbUser).not.toBeNull();
    expect(dbUser.password).not.toBe(validUser.password);
    expect(dbUser.password.startsWith('$2b$')).toBe(true);
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('validates registration payload with Zod and returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'S',
      email: 'not-an-email',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('logs in an existing user and rejects wrong password', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const badRes = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: 'WrongPassword1',
    });
    expect(badRes.status).toBe(401);
    expect(badRes.body.success).toBe(false);

    const okRes = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: validUser.password,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.user.email).toBe(validUser.email);
    expect(okRes.body.data.user.password).toBeUndefined();
  });

  it('protects /api/auth/me and returns user when authenticated', async () => {
    const unauthRes = await request(app).get('/api/auth/me');
    expect(unauthRes.status).toBe(401);

    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(validUser);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.name).toBe(validUser.name);

    await agent.post('/api/auth/logout');
    const afterLogout = await agent.get('/api/auth/me');
    expect(afterLogout.status).toBe(401);
  });

  it('updates profile fields and changes password securely', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(validUser);

    const profileRes = await agent.patch('/api/auth/profile').send({
      name: 'Shivansh S.',
      location: 'Bengaluru, India',
      bio: 'Building full-stack MERN applications.',
    });
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.user.name).toBe('Shivansh S.');
    expect(profileRes.body.data.user.location).toBe('Bengaluru, India');

    const pwFail = await agent.patch('/api/auth/password').send({
      currentPassword: 'WrongPassword1',
      newPassword: 'NewPassword456',
    });
    expect(pwFail.status).toBe(400);

    const pwOk = await agent.patch('/api/auth/password').send({
      currentPassword: validUser.password,
      newPassword: 'NewPassword456',
    });
    expect(pwOk.status).toBe(200);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: 'NewPassword456',
    });
    expect(loginNew.status).toBe(200);
  });
});
