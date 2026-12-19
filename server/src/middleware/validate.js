const { ZodError } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Validate req.body, req.params, and req.query against a Zod schema.
 * Strips unknown keys when using standard z.object(...) schemas.
 */
const validate = (schema) => (req, _res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (parsed.body !== undefined) req.body = parsed.body;
    if (parsed.params !== undefined) req.params = parsed.params;
    if (parsed.query !== undefined) req.query = parsed.query;

    next();
  } catch (err) {
    if (err instanceof ZodError) {
      const formattedErrors = err.errors.map((issue) => ({
        field: issue.path.filter((part) => !['body', 'params', 'query'].includes(part)).join('.') || 'request',
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, formattedErrors));
    }
    return next(err);
  }
};

module.exports = validate;
