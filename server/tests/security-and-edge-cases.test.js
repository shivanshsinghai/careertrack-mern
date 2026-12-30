import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { parseExpiresInMs, signToken } from '../src/utils/jwt.js';

const app = createApp();

async function registerAgent(email, name = 'Test User') {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send({
    name,
    email,
    password: 'Password123',
  });
  expect(res.status).toBe(201);
  return { agent, user: res.body.data.user };
}

function daysFromToday(offset) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

describe('Health, Security & Edge Cases', () => {
  afterEach(() => {
    delete process.env.ENABLE_RATE_LIMIT_IN_TEST;
  });

  it('returns 200 OK from GET /api/health with status and ISO timestamp', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(Number.isNaN(Date.parse(res.body.data.timestamp))).toBe(false);
  });

  it('rejects invalid, unsigned, expired, and orphaned JWT tokens with 401', async () => {
    const invalidRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-real-jwt');
    expect(invalidRes.status).toBe(401);

    const unsignedToken = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, '', {
      algorithm: 'none',
    });
    const noneAlgRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${unsignedToken}`);
    expect(noneAlgRes.status).toBe(401);

    const expiredToken = signToken('507f1f77bcf86cd799439011', { expiresIn: '-10s' });
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.body.message.toLowerCase()).toContain('expired');

    const orphanedToken = signToken('507f1f77bcf86cd799439011', { expiresIn: '1h' });
    const orphanedRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${orphanedToken}`);
    expect(orphanedRes.status).toBe(401);
  });

  it('enforces bcrypt 72-byte password limit on register and password change', async () => {
    const longPassword = `A1${'x'.repeat(75)}`;
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Long Password User',
      email: 'longpw@example.com',
      password: longPassword,
    });
    expect(regRes.status).toBe(400);

    const { agent } = await registerAgent('longpw2@example.com');
    const changeRes = await agent.patch('/api/auth/password').send({
      currentPassword: 'Password123',
      newPassword: longPassword,
    });
    expect(changeRes.status).toBe(400);
  });

  it('parses JWT_EXPIRES_IN into matching cookie maxAge milliseconds', () => {
    expect(parseExpiresInMs('30s')).toBe(30 * 1000);
    expect(parseExpiresInMs('15m')).toBe(15 * 60 * 1000);
    expect(parseExpiresInMs('2h')).toBe(2 * 60 * 60 * 1000);
    expect(parseExpiresInMs('7d')).toBe(7 * 24 * 60 * 60 * 1000);
    expect(parseExpiresInMs('3600')).toBe(3600 * 1000);
  });

  it('clears the auth cookie cleanly on logout', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Logout Test',
      email: 'logout-cookie@example.com',
      password: 'Password123',
    });

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);
    const setCookies = logoutRes.headers['set-cookie'] || [];
    const cleared = setCookies.some(
      (cookie) =>
        cookie.startsWith('careertrack_token=;') ||
        cookie.includes('Expires=Thu, 01 Jan 1970')
    );
    expect(cleared).toBe(true);
  });

  it('blocks disallowed CORS origins with 403 and allows configured origins', async () => {
    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-attacker.example');
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.body.success).toBe(false);

    const allowedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(allowedRes.headers['access-control-allow-credentials']).toBe('true');
  });

  it('blocks cross-site cookie-authenticated mutations via CSRF middleware', async () => {
    const { agent } = await registerAgent('csrf@example.com');

    const crossSiteRes = await agent
      .post('/api/applications')
      .set('Sec-Fetch-Site', 'cross-site')
      .send({
        companyName: 'CSRF Co',
        jobTitle: 'Intern',
        location: 'Remote',
        employmentType: 'Internship',
        applicationDate: daysFromToday(0),
        status: 'Applied',
      });
    expect(crossSiteRes.status).toBe(403);

    const badRefererRes = await agent
      .post('/api/applications')
      .set('Referer', 'https://malicious.example/attack.html')
      .send({
        companyName: 'CSRF Co',
        jobTitle: 'Intern',
        location: 'Remote',
        employmentType: 'Internship',
        applicationDate: daysFromToday(0),
        status: 'Applied',
      });
    expect(badRefererRes.status).toBe(403);

    const badOriginRes = await agent
      .post('/api/applications')
      .set('Sec-Fetch-Site', 'cross-site')
      .set('Origin', 'https://malicious.example')
      .send({
        companyName: 'CSRF Co',
        jobTitle: 'Intern',
        location: 'Remote',
        employmentType: 'Internship',
        applicationDate: daysFromToday(0),
        status: 'Applied',
      });
    expect(badOriginRes.status).toBe(403);

    const allowedCrossOriginRes = await agent
      .post('/api/applications')
      .set('Sec-Fetch-Site', 'cross-site')
      .set('Origin', 'http://localhost:5173')
      .send({
        companyName: 'Allowed Cross-Origin Co',
        jobTitle: 'Intern',
        location: 'Remote',
        employmentType: 'Internship',
        applicationDate: daysFromToday(0),
        status: 'Applied',
      });
    expect(allowedCrossOriginRes.status).toBe(201);
  });

  it('returns 400 for malformed JSON without exposing stack traces', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken"');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid JSON request payload.');
    expect(res.body.stack).toBeUndefined();
  });

  it('enforces authentication rate limiting (429) when enabled', async () => {
    process.env.ENABLE_RATE_LIMIT_IN_TEST = 'true';
    const rateLimitedApp = createApp();
    let hit429 = false;

    for (let i = 0; i < 30; i += 1) {
      const res = await request(rateLimitedApp).post('/api/auth/login').send({
        email: 'ratelimit@example.com',
        password: 'WrongPassword1',
      });
      if (res.status === 429) {
        hit429 = true;
        expect(res.body.success).toBe(false);
        break;
      }
    }

    expect(hit429).toBe(true);
  });

  it('validates pagination bounds and returns accurate meta counts', async () => {
    const { agent } = await registerAgent('paginate@example.com');

    for (let i = 1; i <= 5; i += 1) {
      await agent.post('/api/applications').send({
        companyName: `Company ${i}`,
        jobTitle: `Role ${i}`,
        location: 'Remote',
        employmentType: 'Internship',
        applicationDate: daysFromToday(-i),
        status: 'Applied',
      });
    }

    const page1 = await agent.get('/api/applications?page=1&limit=2');
    expect(page1.status).toBe(200);
    expect(page1.body.data.applications).toHaveLength(2);
    expect(page1.body.meta).toEqual({ total: 5, page: 1, limit: 2, totalPages: 3 });

    const page3 = await agent.get('/api/applications?page=3&limit=2');
    expect(page3.status).toBe(200);
    expect(page3.body.data.applications).toHaveLength(1);

    expect((await agent.get('/api/applications?page=0')).status).toBe(400);
    expect((await agent.get('/api/applications?limit=101')).status).toBe(400);
  });

  it('preserves omitted optional dates on partial PATCH and allows explicit null clearing', async () => {
    const { agent } = await registerAgent('partial@example.com');
    const interview = daysFromToday(4);
    const followUp = daysFromToday(2);

    const createRes = await agent.post('/api/applications').send({
      companyName: 'Preserve Dates Co',
      jobTitle: 'SWE Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDate: daysFromToday(-1),
      status: 'Interview',
      interviewDate: interview,
      followUpDate: followUp,
      notes: 'Initial note',
    });
    const appId = createRes.body.data.application._id;

    // Update only notes — interviewDate and followUpDate MUST stay intact
    const partialRes = await agent.patch(`/api/applications/${appId}`).send({
      notes: 'Updated note only',
    });
    expect(partialRes.status).toBe(200);
    expect(partialRes.body.data.application.notes).toBe('Updated note only');
    expect(partialRes.body.data.application.interviewDate.slice(0, 10)).toBe(interview);
    expect(partialRes.body.data.application.followUpDate.slice(0, 10)).toBe(followUp);

    // Explicit followUpDate: null clears follow-up ("Mark done") while keeping interviewDate
    const clearRes = await agent.patch(`/api/applications/${appId}`).send({
      followUpDate: null,
    });
    expect(clearRes.status).toBe(200);
    expect(clearRes.body.data.application.followUpDate).toBeNull();
    expect(clearRes.body.data.application.interviewDate.slice(0, 10)).toBe(interview);
  });

  it('prevents owner mass assignment and rejects invalid status patch', async () => {
    const { agent: alice } = await registerAgent('owner-a@example.com', 'Alice');
    const { user: bob } = await registerAgent('owner-b@example.com', 'Bob');

    const createRes = await alice.post('/api/applications').send({
      companyName: 'Ownership Co',
      jobTitle: 'Developer',
      location: 'Pune',
      employmentType: 'Full-time',
      applicationDate: daysFromToday(0),
      status: 'Applied',
    });
    const appId = createRes.body.data.application._id;

    const hijackRes = await alice.patch(`/api/applications/${appId}`).send({
      owner: bob._id,
      location: 'Hyderabad',
    });
    expect(hijackRes.status).toBe(200);
    expect(hijackRes.body.data.application.location).toBe('Hyderabad');

    const aliceDbUser = await User.findOne({ email: 'owner-a@example.com' });
    expect(String(hijackRes.body.data.application.owner)).toBe(String(aliceDbUser._id));

    const badStatusPatch = await alice.patch(`/api/applications/${appId}/status`).send({
      status: 'NotARealStatus',
    });
    expect(badStatusPatch.status).toBe(400);
  });

  it('handles today UTC date boundaries and excludes Withdrawn follow-ups', async () => {
    const { agent } = await registerAgent('dates@example.com');
    const today = daysFromToday(0);

    await agent.post('/api/applications').send({
      companyName: 'Today Co',
      jobTitle: 'Full Stack Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDate: today,
      status: 'Interview',
      interviewDate: today,
      followUpDate: today,
    });

    await agent.post('/api/applications').send({
      companyName: 'Withdrawn Co',
      jobTitle: 'Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDate: daysFromToday(-10),
      status: 'Withdrawn',
      interviewDate: daysFromToday(2),
      followUpDate: daysFromToday(-3),
    });

    const dashRes = await agent.get('/api/applications/stats/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.summary.upcomingInterviews).toBe(1);
    expect(dashRes.body.data.summary.overdueFollowUps).toBe(0);

    const scheduleRes = await agent.get('/api/applications/stats/schedule');
    expect(scheduleRes.status).toBe(200);
    expect(scheduleRes.body.data.upcomingInterviews).toHaveLength(1);
    expect(scheduleRes.body.data.upcomingInterviews[0].companyName).toBe('Today Co');
    expect(scheduleRes.body.data.overdueFollowUps).toHaveLength(0);
    expect(scheduleRes.body.data.upcomingFollowUps).toHaveLength(1);
    expect(scheduleRes.body.data.upcomingFollowUps[0].companyName).toBe('Today Co');
  });
});
