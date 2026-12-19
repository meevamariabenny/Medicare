/**
 * Returns a clean 404 JSON response for any unknown API route.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Route not found",
  });
}

/**
 * Centralized Express error handler.
 * Converts common Mongoose and JSON errors into safe, readable responses
 * without leaking internal stack traces, secrets, or personal data.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.isOperational ? err.message : "Internal server error";
  let details = undefined;

  // Malformed JSON request body
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  // Mongoose schema validation failure
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    details = Object.values(err.errors).map((item) => item.message);
  }

  // Invalid MongoDB ObjectId cast
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"}`;
  }

  // Duplicate unique field (for example, email already registered)
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with that unique value already exists";
  }

  // Log only safe metadata (never log request bodies or private records)
  if (statusCode >= 500) {
    console.error("Server error:", err.name, err.message);
  }

  const response = { error: message };
  if (details) {
    response.details = details;
  }

  res.status(statusCode).json(response);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
