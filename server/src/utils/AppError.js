class AppError extends Error {
  /**
   * Create a structured operational error handled by the global error middleware.
   * @param {string} message
   * @param {number} statusCode
   * @param {Array<{field?: string, message: string}>} [errors]
   */
  constructor(message, statusCode = 500, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
