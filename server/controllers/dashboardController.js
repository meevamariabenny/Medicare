const MedicineReminder = require("../models/MedicineReminder");
const ReminderLog = require("../models/ReminderLog");
const Appointment = require("../models/Appointment");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/dashboard
// Returns the authenticated user's active reminders, upcoming appointments,
// and recent reminder logs for the dashboard overview.
const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);

  const [activeReminders, upcomingAppointments, recentLogs] = await Promise.all(
    [
      MedicineReminder.find({ user: userId, status: "active" })
        .sort({ createdAt: -1 })
        .limit(10),
      Appointment.find({
        user: userId,
        status: "upcoming",
        appointmentDate: { $gte: startOfToday },
      })
        .sort({ appointmentDate: 1, appointmentTime: 1 })
        .limit(10),
      ReminderLog.find({ user: userId })
        .sort({ scheduledDate: -1, createdAt: -1 })
        .limit(10),
    ]
  );

  res.status(200).json({
    activeReminders,
    upcomingAppointments,
    recentLogs,
  });
});

module.exports = {
  getDashboardSummary,
};
