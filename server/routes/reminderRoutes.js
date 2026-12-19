const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  validateObjectIdParam,
  validateReminderPayload,
  validateReminderStatus,
} = require("../middleware/validate");
const {
  listReminders,
  getReminderById,
  createReminder,
  updateReminder,
  updateReminderStatus,
  deleteReminder,
} = require("../controllers/reminderController");

const router = express.Router();

// Protect every reminder endpoint — users can only access their own records
router.use(requireAuth);

router.get("/", listReminders);
router.post("/", validateReminderPayload(), createReminder);
router.get("/:id", validateObjectIdParam("id"), getReminderById);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateReminderPayload({ partial: true }),
  updateReminder
);
router.patch(
  "/:id/status",
  validateObjectIdParam("id"),
  validateReminderStatus,
  updateReminderStatus
);
router.delete("/:id", validateObjectIdParam("id"), deleteReminder);

module.exports = router;
