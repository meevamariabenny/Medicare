const bcrypt = require("bcryptjs");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { signAuthToken } = require("../utils/jwt");

const BCRYPT_SALT_ROUNDS = 12;

// Shapes the public user object so passwordHash is never returned
function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
const register = asyncHandler(async (req, res, next) => {
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError("An account with this email already exists", 409));
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name,
    email,
    passwordHash,
  });

  const token = signAuthToken(user._id);

  res.status(201).json({
    token,
    user: toPublicUser(user),
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res, next) => {
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  // Explicitly select passwordHash because User schema hides it by default
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user) {
    return next(new AppError("Invalid email or password", 401));
  }

  const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordMatch) {
    return next(new AppError("Invalid email or password", 401));
  }

  const token = signAuthToken(user._id);

  res.status(200).json({
    token,
    user: toPublicUser(user),
  });
});

// GET /api/auth/me (protected)
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new AppError("User account not found", 404));
  }

  res.status(200).json({
    user: toPublicUser(user),
  });
});

module.exports = {
  register,
  login,
  getMe,
};
