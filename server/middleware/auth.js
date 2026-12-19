const mongoose = require("mongoose");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { verifyAuthToken } = require("../utils/jwt");

/**
 * Verifies the Bearer JWT on protected routes and attaches req.user = { id }.
 * Ensures missing, invalid, expired, or deleted-user tokens are rejected.
 */
const requireAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return next(new AppError("Authentication required", 401));
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch (error) {
    if (error.isOperational) {
      return next(error);
    }
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Authentication token has expired", 401));
    }
    return next(new AppError("Invalid authentication token", 401));
  }

  if (!payload.sub || !mongoose.isValidObjectId(payload.sub)) {
    return next(new AppError("Invalid authentication token", 401));
  }

  const userExists = await User.exists({ _id: payload.sub });
  if (!userExists) {
    return next(new AppError("Authentication required", 401));
  }

  req.user = { id: String(payload.sub) };
  return next();
});

module.exports = {
  requireAuth,
};
