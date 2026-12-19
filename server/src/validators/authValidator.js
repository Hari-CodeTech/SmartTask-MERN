const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60, 'Name must be at most 60 characters'),
    email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must be at most 100 characters'),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
});

const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60).optional(),
      currentPassword: z.string().min(1).optional(),
      newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100).optional(),
    })
    .refine(
      (data) => !(data.newPassword && !data.currentPassword),
      { message: 'Current password is required to set a new password', path: ['currentPassword'] }
    ),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
};
