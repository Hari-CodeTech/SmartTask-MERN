const { z } = require('zod');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/Task');
const { objectIdSchema, optionalNullableDate } = require('./commonValidator');

const tagsSchema = z
  .array(z.string().trim().min(1).max(30))
  .max(5, 'A task can have at most 5 tags')
  .optional();

const createTaskSchema = z.object({
  params: z.object({
    projectId: objectIdSchema,
  }),
  body: z.object({
    title: z.string().trim().min(2, 'Task title must be at least 2 characters').max(150),
    description: z.string().trim().max(2000).optional().default(''),
    status: z.enum(TASK_STATUSES).optional().default('todo'),
    priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
    dueDate: optionalNullableDate,
    tags: tagsSchema.default([]),
  }),
});

const createPersonalTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2, 'Task title must be at least 2 characters').max(150),
    description: z.string().trim().max(2000).optional().default(''),
    status: z.enum(TASK_STATUSES).optional().default('todo'),
    priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
    dueDate: optionalNullableDate,
    tags: tagsSchema.default([]),
  }),
});

const updateTaskSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      title: z.string().trim().min(2, 'Task title must be at least 2 characters').max(150).optional(),
      description: z.string().trim().max(2000).optional(),
      status: z.enum(TASK_STATUSES).optional(),
      priority: z.enum(TASK_PRIORITIES).optional(),
      dueDate: optionalNullableDate,
      tags: tagsSchema,
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

const updateTaskStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(TASK_STATUSES),
  }),
});

const taskIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

const listTasksSchema = z.object({
  query: z.object({
    projectId: objectIdSchema.optional(),
    status: z.enum(TASK_STATUSES).optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    search: z.string().trim().max(100).optional(),
    overdue: z.enum(['true', 'false']).optional(),
    sortBy: z.enum(['createdAt', 'dueDate', 'priority', 'title', 'updatedAt']).optional().default('createdAt'),
    order: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  }),
});

module.exports = {
  createTaskSchema,
  createPersonalTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  taskIdParamSchema,
  listTasksSchema,
};
