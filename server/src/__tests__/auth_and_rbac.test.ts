import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('PMFlow Backend API & RBAC Integration Tests', () => {
  let adminToken: string;
  let pmToken: string;
  let memberToken: string;
  let testProjectId: string;

  beforeAll(async () => {
    // 1. Login as Admin
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@pmflow.dev', password: 'password123' });
    expect(adminRes.status).toBe(200);
    adminToken = adminRes.body.token;

    // 2. Login as PM
    const pmRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sarah.pm@pmflow.dev', password: 'password123' });
    expect(pmRes.status).toBe(200);
    pmToken = pmRes.body.token;

    // 3. Login as Team Member
    const memberRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex.dev@pmflow.dev', password: 'password123' });
    expect(memberRes.status).toBe(200);
    memberToken = memberRes.body.token;
  });

  it('GET /api/auth/me should return authenticated user profile', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${pmToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('sarah.pm@pmflow.dev');
    expect(res.body.user.role).toBe('PROJECT_MANAGER');
  });

  it('GET /api/dashboard/summary should return dashboard metrics and distribution', async () => {
    const res = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.metrics).toBeDefined();
    expect(res.body.metrics.totalProjects).toBeGreaterThanOrEqual(3);
    expect(res.body.taskStatusDistribution).toBeDefined();
  });

  it('POST /api/projects should allow Project Manager to create a project', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${pmToken}`)
      .send({
        name: 'AI Code Assistant Integration',
        description: 'Exploring LLM copilot workflows for developer velocity',
        status: 'PLANNED',
        priority: 'MEDIUM',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      });

    expect(res.status).toBe(201);
    expect(res.body.project.name).toBe('AI Code Assistant Integration');
    testProjectId = res.body.project.id;
  });

  it('POST /api/projects should reject Team Member from creating projects (403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({
        name: 'Unauthorized Project Creation',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
      });

    expect(res.status).toBe(403);
  });

  it('POST /api/tasks should allow PM to create task in project', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${pmToken}`)
      .send({
        title: 'Evaluate Claude & Gemini API latency',
        description: 'Benchmark token generation and throughput',
        status: 'TODO',
        priority: 'HIGH',
        projectId: testProjectId,
      });

    expect(res.status).toBe(201);
    expect(res.body.task.title).toBe('Evaluate Claude & Gemini API latency');
  });

  it('GET /api/reports/progress should be accessible to PM/Admin only', async () => {
    // PM should succeed
    const pmReport = await request(app)
      .get('/api/reports/progress')
      .set('Authorization', `Bearer ${pmToken}`);
    expect(pmReport.status).toBe(200);
    expect(pmReport.body.progressData).toBeDefined();

    // Team Member should be 403 Forbidden
    const memberReport = await request(app)
      .get('/api/reports/progress')
      .set('Authorization', `Bearer ${memberToken}`);
    expect(memberReport.status).toBe(403);
  });
});
