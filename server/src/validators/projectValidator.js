const { z } = require('zod');
const { PROJECT_STATUSES } = require('../models/Project');
const { objectIdSchema, optionalNullableDate } = require('./commonValidator');

const hexColorRegex = /^#[0-9a-fA-F]{6}$/;

const createProjectSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Project name must be at least 2 characters').max(100),
    description: z.string().trim().max(1000).optional().default(''),
    status: z.enum(PROJECT_STATUSES).optional().default('active'),
    color: z.string().trim().regex(hexColorRegex, 'Color must be a 6-digit hex code').optional().default('#3B82F6'),
    dueDate: optionalNullableDate,
  }),
});

const updateProjectSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      name: z.string().trim().min(2, 'Project name must be at least 2 characters').max(100).optional(),
      description: z.string().trim().max(1000).optional(),
      status: z.enum(PROJECT_STATUSES).optional(),
      color: z.string().trim().regex(hexColorRegex, 'Color must be a 6-digit hex code').optional(),
      dueDate: optionalNullableDate,
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

const projectIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

const listProjectsSchema = z.object({
  query: z.object({
    status: z.enum(PROJECT_STATUSES).optional(),
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  }),
});

module.exports = {
  createProjectSchema,
  updateProjectSchema,
  projectIdParamSchema,
  listProjectsSchema,
};
