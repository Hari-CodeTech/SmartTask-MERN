const { registerSchema, updateProfileSchema } = require('../../src/validators/authValidator');
const { createProjectSchema } = require('../../src/validators/projectValidator');
const { createTaskSchema, updateTaskStatusSchema } = require('../../src/validators/taskValidator');

describe('Zod Request Validators (Unit)', () => {
  it('validates and normalizes registration payload', () => {
    const parsed = registerSchema.parse({
      body: {
        name: '  Alex Morgan  ',
        email: 'ALEX@Example.COM ',
        password: 'Password123!',
      },
    });

    expect(parsed.body.name).toBe('Alex Morgan');
    expect(parsed.body.email).toBe('alex@example.com');
  });

  it('rejects password update when currentPassword is missing', () => {
    const result = updateProfileSchema.safeParse({
      body: { newPassword: 'NewPassword123!' },
    });
    expect(result.success).toBe(false);
  });

  it('validates project hex color and defaults', () => {
    const parsed = createProjectSchema.parse({
      body: { name: 'Roadmap 2026' },
    });
    expect(parsed.body.status).toBe('active');
    expect(parsed.body.color).toBe('#3B82F6');

    const badColor = createProjectSchema.safeParse({
      body: { name: 'Roadmap', color: 'blue' },
    });
    expect(badColor.success).toBe(false);
  });

  it('validates task creation params and status enum', () => {
    const validId = '507f1f77bcf86cd799439011';
    const parsed = createTaskSchema.parse({
      params: { projectId: validId },
      body: { title: 'Write unit tests', tags: ['jest', 'api'] },
    });
    expect(parsed.body.status).toBe('todo');
    expect(parsed.body.priority).toBe('medium');

    const badStatus = updateTaskStatusSchema.safeParse({
      params: { id: validId },
      body: { status: 'unknown_stage' },
    });
    expect(badStatus.success).toBe(false);
  });
});
