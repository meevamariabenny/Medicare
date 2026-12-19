/**
 * Custom error class with an HTTP status code so controllers can pass
 * predictable errors (400, 401, 403, 404, 409) to the centralized handler.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

module.exports = AppError;
