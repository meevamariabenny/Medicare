const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  validateObjectIdParam,
  validateReminderLogPayload,
} = require("../middleware/validate");
const {
  listReminderLogs,
  getReminderLogById,
  createReminderLog,
  updateReminderLog,
  deleteReminderLog,
} = require("../controllers/reminderLogController");

const router = express.Router();

// Protect every reminder log endpoint — users can only access their own history
router.use(requireAuth);

router.get("/", listReminderLogs);
router.post("/", validateReminderLogPayload(), createReminderLog);
router.get("/:id", validateObjectIdParam("id"), getReminderLogById);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateReminderLogPayload({ partial: true }),
  updateReminderLog
);
router.delete("/:id", validateObjectIdParam("id"), deleteReminderLog);

module.exports = router;
