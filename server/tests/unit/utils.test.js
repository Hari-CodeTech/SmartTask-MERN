process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_smarttask_suite';

const AppError = require('../../src/utils/AppError');
const asyncHandler = require('../../src/utils/asyncHandler');
const { signToken, verifyToken } = require('../../src/utils/jwt');
const { escapeRegex } = require('../../src/utils/regex');

describe('Backend Utilities (Unit)', () => {
  it('AppError captures statusCode, message, and field errors', () => {
    const err = new AppError('Validation failed', 400, [{ field: 'email', message: 'Invalid' }]);
    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Validation failed');
    expect(err.isOperational).toBe(true);
    expect(err.errors).toEqual([{ field: 'email', message: 'Invalid' }]);
  });

  it('asyncHandler forwards rejected promises to next()', async () => {
    const boom = new AppError('Boom', 500);
    const next = jest.fn();
    const handler = asyncHandler(async () => {
      throw boom;
    });

    await handler({}, {}, next);
    expect(next).toHaveBeenCalledWith(boom);
  });

  it('signs and verifies JWT payloads', () => {
    const token = signToken({ id: 'user123', role: 'user' });
    const decoded = verifyToken(token);
    expect(decoded.id).toBe('user123');
    expect(decoded.role).toBe('user');
  });

  it('escapes regex metacharacters safely', () => {
    expect(escapeRegex('fix [auth] (v1.0)+?')).toBe('fix \\[auth\\] \\(v1\\.0\\)\\+\\?');
  });
});
