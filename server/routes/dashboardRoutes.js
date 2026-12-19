const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { getDashboardSummary } = require("../controllers/dashboardController");

const router = express.Router();

// Protect the dashboard summary — only returns the logged-in user's own items
router.use(requireAuth);

router.get("/", getDashboardSummary);

module.exports = router;
