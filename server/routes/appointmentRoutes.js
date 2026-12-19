const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  validateObjectIdParam,
  validateAppointmentPayload,
} = require("../middleware/validate");
const {
  listAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");

const router = express.Router();

// Protect every appointment endpoint — users can only access their own appointments
router.use(requireAuth);

router.get("/", listAppointments);
router.post("/", validateAppointmentPayload(), createAppointment);
router.get("/:id", validateObjectIdParam("id"), getAppointmentById);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateAppointmentPayload({ partial: true }),
  updateAppointment
);
router.delete("/:id", validateObjectIdParam("id"), deleteAppointment);

module.exports = router;
