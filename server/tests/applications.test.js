import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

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

describe('Applications API', () => {
  it('blocks unauthenticated access to all application endpoints', async () => {
    expect((await request(app).get('/api/applications')).status).toBe(401);
    expect((await request(app).get('/api/applications/stats/dashboard')).status).toBe(401);
    expect((await request(app).get('/api/applications/stats/schedule')).status).toBe(401);
  });

  it('supports full CRUD lifecycle and status updates', async () => {
    const { agent } = await registerAgent('crud@example.com');

    const createRes = await agent.post('/api/applications').send({
      companyName: 'Frigga Cloud',
      jobTitle: 'Software Developer Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationUrl: 'https://friggacloud.com/careers',
      applicationDate: daysFromToday(-2),
      status: 'Applied',
      interviewDate: daysFromToday(3),
      followUpDate: daysFromToday(1),
      notes: 'Focus on MERN stack and clean API design.',
    });

    expect(createRes.status).toBe(201);
    const created = createRes.body.data.application;
    expect(created.companyName).toBe('Frigga Cloud');
    expect(created.status).toBe('Applied');

    const listRes = await agent.get('/api/applications');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.applications).toHaveLength(1);

    const getRes = await agent.get(`/api/applications/${created._id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.application._id).toBe(created._id);

    const patchRes = await agent.patch(`/api/applications/${created._id}`).send({
      location: 'Bengaluru (Hybrid)',
      notes: 'Updated notes after recruiter screen.',
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.application.location).toBe('Bengaluru (Hybrid)');

    const statusRes = await agent.patch(`/api/applications/${created._id}/status`).send({
      status: 'Interview',
    });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.application.status).toBe('Interview');

    const deleteRes = await agent.delete(`/api/applications/${created._id}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await agent.get(`/api/applications/${created._id}`);
    expect(afterDelete.status).toBe(404);
  });

  it('rejects invalid ObjectIds, invalid URLs, and invalid statuses', async () => {
    const { agent } = await registerAgent('validate@example.com');

    const badId = await agent.get('/api/applications/not-a-valid-id');
    expect(badId.status).toBe(400);

    const badUrl = await agent.post('/api/applications').send({
      companyName: 'Acme',
      jobTitle: 'Engineer',
      location: 'Remote',
      employmentType: 'Full-time',
      applicationUrl: 'javascript:alert(1)',
      applicationDate: daysFromToday(0),
      status: 'Applied',
    });
    expect(badUrl.status).toBe(400);

    const badStatus = await agent.post('/api/applications').send({
      companyName: 'Acme',
      jobTitle: 'Engineer',
      location: 'Remote',
      employmentType: 'Full-time',
      applicationDate: daysFromToday(0),
      status: 'HiredForever',
    });
    expect(badStatus.status).toBe(400);
  });

  it('strictly isolates data between different authenticated users', async () => {
    const { agent: userA } = await registerAgent('alice@example.com', 'Alice');
    const { agent: userB } = await registerAgent('bob@example.com', 'Bob');

    const createRes = await userA.post('/api/applications').send({
      companyName: 'Secret Corp',
      jobTitle: 'Backend Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDate: daysFromToday(0),
      status: 'Applied',
    });
    const appId = createRes.body.data.application._id;

    // User B cannot list, view, update, change status, or delete User A's application
    const listB = await userB.get('/api/applications');
    expect(listB.body.data.applications).toHaveLength(0);

    expect((await userB.get(`/api/applications/${appId}`)).status).toBe(404);
    expect(
      (await userB.patch(`/api/applications/${appId}`).send({ companyName: 'Hacked' })).status
    ).toBe(404);
    expect(
      (await userB.patch(`/api/applications/${appId}/status`).send({ status: 'Offer' })).status
    ).toBe(404);
    expect((await userB.delete(`/api/applications/${appId}`)).status).toBe(404);

    // Confirm User A's record is untouched
    const checkA = await userA.get(`/api/applications/${appId}`);
    expect(checkA.status).toBe(200);
    expect(checkA.body.data.application.companyName).toBe('Secret Corp');
  });

  it('supports search, status filter, employment type filter, and sorting', async () => {
    const { agent } = await registerAgent('filter@example.com');

    await agent.post('/api/applications').send({
      companyName: 'Alpha Systems',
      jobTitle: 'Frontend Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDate: daysFromToday(-10),
      status: 'Applied',
    });
    await agent.post('/api/applications').send({
      companyName: 'Beta Cloud',
      jobTitle: 'Full Stack Developer',
      location: 'Pune',
      employmentType: 'Full-time',
      applicationDate: daysFromToday(-1),
      status: 'Interview',
    });
    await agent.post('/api/applications').send({
      companyName: 'Gamma Labs',
      jobTitle: 'Software Intern',
      location: 'Delhi',
      employmentType: 'Internship',
      applicationDate: daysFromToday(-5),
      status: 'Offer',
    });

    const searchRes = await agent.get('/api/applications?search=beta');
    expect(searchRes.body.data.applications).toHaveLength(1);
    expect(searchRes.body.data.applications[0].companyName).toBe('Beta Cloud');

    const statusRes = await agent.get('/api/applications?status=Offer');
    expect(statusRes.body.data.applications).toHaveLength(1);
    expect(statusRes.body.data.applications[0].companyName).toBe('Gamma Labs');

    const typeRes = await agent.get('/api/applications?employmentType=Internship');
    expect(typeRes.body.data.applications).toHaveLength(2);

    const sortAsc = await agent.get('/api/applications?sortBy=applicationDate&sortOrder=asc');
    expect(sortAsc.body.data.applications[0].companyName).toBe('Alpha Systems');

    const sortDesc = await agent.get('/api/applications?sortBy=applicationDate&sortOrder=desc');
    expect(sortDesc.body.data.applications[0].companyName).toBe('Beta Cloud');
  });

  it('computes accurate dashboard statistics and schedule overdue indicators', async () => {
    const { agent } = await registerAgent('stats@example.com');

    await agent.post('/api/applications').send({
      companyName: 'Saved Co',
      jobTitle: 'SWE Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDate: daysFromToday(-3),
      status: 'Saved',
    });
    await agent.post('/api/applications').send({
      companyName: 'Interview Co',
      jobTitle: 'Backend Intern',
      location: 'Bengaluru',
      employmentType: 'Internship',
      applicationDate: daysFromToday(-6),
      status: 'Interview',
      interviewDate: daysFromToday(2),
      followUpDate: daysFromToday(-2), // overdue
    });
    await agent.post('/api/applications').send({
      companyName: 'Offer Co',
      jobTitle: 'Full Stack Intern',
      location: 'Remote',
      employmentType: 'Internship',
      applicationDate: daysFromToday(-12),
      status: 'Offer',
      followUpDate: daysFromToday(4), // upcoming
    });
    await agent.post('/api/applications').send({
      companyName: 'Rejected Co',
      jobTitle: 'Developer',
      location: 'Mumbai',
      employmentType: 'Full-time',
      applicationDate: daysFromToday(-15),
      status: 'Rejected',
      followUpDate: daysFromToday(-5), // closed, should not count as overdue
    });

    const dashRes = await agent.get('/api/applications/stats/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.summary).toEqual({
      totalApplications: 4,
      submittedApplications: 3,
      upcomingInterviews: 1,
      offers: 1,
      rejections: 1,
      overdueFollowUps: 1,
    });

    const scheduleRes = await agent.get('/api/applications/stats/schedule');
    expect(scheduleRes.status).toBe(200);
    expect(scheduleRes.body.data.upcomingInterviews).toHaveLength(1);
    expect(scheduleRes.body.data.overdueFollowUps).toHaveLength(1);
    expect(scheduleRes.body.data.overdueFollowUps[0].companyName).toBe('Interview Co');
    expect(scheduleRes.body.data.upcomingFollowUps).toHaveLength(1);
    expect(scheduleRes.body.data.upcomingFollowUps[0].companyName).toBe('Offer Co');
  });
});
