/**
 * Send a standardized JSON success response.
 */
const sendSuccess = (res, { statusCode = 200, data = null, meta = undefined, message = undefined } = {}) => {
  const payload = { success: true };
  if (message !== undefined) payload.message = message;
  if (data !== undefined) payload.data = data;
  if (meta !== undefined) payload.meta = meta;
  return res.status(statusCode).json(payload);
};

module.exports = { sendSuccess };
