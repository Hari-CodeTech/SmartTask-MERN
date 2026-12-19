require('./setup');
const request = require('supertest');
const app = require('../src/app');
const { registerUser } = require('./helpers');

describe('Projects API (/api/v1/projects)', () => {
  it('supports full CRUD lifecycle and computes task stats', async () => {
    const { token } = await registerUser();

    // Create
    const createRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Capstone Tracker',
        description: 'Manage capstone milestones',
        color: '#10B981',
      });

    expect(createRes.status).toBe(201);
    const projectId = createRes.body.data._id;
    expect(createRes.body.data.taskStats).toEqual({ total: 0, done: 0 });

    // List
    const listRes = await request(app)
      .get('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.meta.total).toBe(1);

    // Update
    const patchRes = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('completed');

    // Delete
    const delRes = await request(app)
      .delete(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);

    const getDeleted = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getDeleted.status).toBe(404);
  });

  it('prevents cross-user access (IDOR protection) and validates ObjectId', async () => {
    const userA = await registerUser({ email: 'usera@example.com' });
    const userB = await registerUser({ email: 'userb@example.com' });

    const created = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: 'Private Project' });

    const projectId = created.body.data._id;

    // User B tries to read, update, delete User A's project
    const readRes = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(readRes.status).toBe(404);

    const patchRes = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ name: 'Hacked' });
    expect(patchRes.status).toBe(404);

    // Invalid ObjectId
    const badIdRes = await request(app)
      .get('/api/v1/projects/not-a-valid-id')
      .set('Authorization', `Bearer ${userA.token}`);
    expect(badIdRes.status).toBe(400);
  });

  it('cascade-deletes tasks when a project is deleted', async () => {
    const { token } = await registerUser();

    const projectRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Cascade Test' });
    const projectId = projectRes.body.data._id;

    await request(app)
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task inside project' });

    await request(app)
      .delete(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`);

    const tasksRes = await request(app)
      .get('/api/v1/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(tasksRes.status).toBe(200);
    expect(tasksRes.body.data).toHaveLength(0);
  });
});
