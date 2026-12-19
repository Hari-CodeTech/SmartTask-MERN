require('./setup');
const request = require('supertest');
const app = require('../src/app');
const { registerUser } = require('./helpers');

describe('Tasks & Dashboard API', () => {
  it('creates standalone personal tasks and prevents cross-user access', async () => {
    const userA = await registerUser({ email: 'taskowner@example.com' });
    const userB = await registerUser({ email: 'taskother@example.com' });

    const createRes = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        title: 'Personal assessment task',
        description: 'Complete independently',
        priority: 'high',
        status: 'todo',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.project).toBeNull();
    expect(createRes.body.data.createdBy).toBe(userA.user._id);

    const ownerList = await request(app)
      .get('/api/v1/tasks')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(ownerList.status).toBe(200);
    expect(ownerList.body.data).toHaveLength(1);

    const otherList = await request(app)
      .get('/api/v1/tasks')
      .set('Authorization', `Bearer ${userB.token}`);
    expect(otherList.status).toBe(200);
    expect(otherList.body.data).toHaveLength(0);

    const otherRead = await request(app)
      .get(`/api/v1/tasks/${createRes.body.data._id}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(otherRead.status).toBe(404);

    const otherUpdate = await request(app)
      .patch(`/api/v1/tasks/${createRes.body.data._id}`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ title: 'Unauthorized change' });
    expect(otherUpdate.status).toBe(404);

    const updateRes = await request(app)
      .patch(`/api/v1/tasks/${createRes.body.data._id}/status`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ status: 'done' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.completedAt).toBeTruthy();

    const deleteRes = await request(app)
      .delete(`/api/v1/tasks/${createRes.body.data._id}`)
      .set('Authorization', `Bearer ${userA.token}`);
    expect(deleteRes.status).toBe(200);
  });

  it('rejects unauthorized task access and validates task payloads', async () => {
    const unauthenticated = await request(app).get('/api/v1/tasks');
    expect(unauthenticated.status).toBe(401);

    const user = await registerUser({ email: 'validation@example.com' });
    const invalid = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ title: 'x', priority: 'not-a-priority' });
    expect(invalid.status).toBe(400);
  });

  it('creates tasks, filters by status/priority/search, and updates completedAt', async () => {
    const { token } = await registerUser();

    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Backend Sprint' });
    const projectId = projRes.body.data._id;

    const t1 = await request(app)
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Implement rate limiting',
        priority: 'urgent',
        status: 'todo',
        tags: ['security'],
      });
    expect(t1.status).toBe(201);
    expect(t1.body.data.completedAt).toBeNull();

    await request(app)
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Write API docs',
        priority: 'low',
        status: 'in_progress',
      });

    // Move t1 to done -> completedAt should be populated
    const doneRes = await request(app)
      .patch(`/api/v1/tasks/${t1.body.data._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'done' });
    expect(doneRes.status).toBe(200);
    expect(doneRes.body.data.completedAt).toBeTruthy();

    // Filter by priority=urgent
    const filtered = await request(app)
      .get('/api/v1/tasks?priority=urgent')
      .set('Authorization', `Bearer ${token}`);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].title).toBe('Implement rate limiting');

    // Dashboard summary
    const dashRes = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${token}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.projects.total).toBe(1);
    expect(dashRes.body.data.tasks.total).toBe(2);
    expect(dashRes.body.data.tasks.byStatus.done).toBe(1);
  });
});
