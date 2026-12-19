const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  validateRegisterPayload,
  validateLoginPayload,
} = require("../middleware/validate");
const { register, login, getMe } = require("../controllers/authController");

const router = express.Router();

// Public authentication routes
router.post("/register", validateRegisterPayload, register);
router.post("/login", validateLoginPayload, login);

// Protected route returning the currently authenticated user's profile
router.get("/me", requireAuth, getMe);

module.exports = router;
