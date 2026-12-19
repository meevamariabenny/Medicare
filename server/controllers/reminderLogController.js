const mongoose = require("mongoose");
const MedicineReminder = require("../models/MedicineReminder");
const ReminderLog = require("../models/ReminderLog");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { LOG_STATUSES } = require("../middleware/validate");

// GET /api/reminder-logs
const listReminderLogs = asyncHandler(async (req, res, next) => {
  const filter = { user: req.user.id };

  if (req.query.status && LOG_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  if (req.query.reminderId) {
    if (!mongoose.isValidObjectId(req.query.reminderId)) {
      return next(new AppError("Invalid reminderId query parameter", 400));
    }
    filter.reminder = req.query.reminderId;
  }

  const requestedLimit = Number(req.query.limit) || 50;
  const limit = Math.min(Math.max(requestedLimit, 1), 200);

  const logs = await ReminderLog.find(filter)
    .sort({ scheduledDate: -1, createdAt: -1 })
    .limit(limit);

  res.status(200).json({ logs });
});

// GET /api/reminder-logs/:id
const getReminderLogById = asyncHandler(async (req, res, next) => {
  const log = await ReminderLog.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!log) {
    return next(new AppError("Reminder log not found", 404));
  }

  res.status(200).json({ log });
});

// POST /api/reminder-logs
const createReminderLog = asyncHandler(async (req, res, next) => {
  // Confirm the referenced reminder exists AND belongs to the logged-in user
  const reminder = await MedicineReminder.findOne({
    _id: req.body.reminderId,
    user: req.user.id,
  });

  if (!reminder) {
    return next(new AppError("Medicine reminder not found", 404));
  }

  const log = await ReminderLog.create({
    user: req.user.id,
    reminder: reminder._id,
    medicineName: reminder.medicineName,
    scheduledDate: new Date(req.body.scheduledDate),
    scheduledTime: req.body.scheduledTime
      ? req.body.scheduledTime.trim()
      : reminder.reminderTimes[0] || "",
    status: req.body.status,
    recordedAt: new Date(),
    note: req.body.note ? req.body.note.trim() : "",
  });

  res.status(201).json({ log });
});

// PUT /api/reminder-logs/:id
const updateReminderLog = asyncHandler(async (req, res, next) => {
  const updates = {};

  if (req.body.scheduledDate !== undefined) {
    updates.scheduledDate = new Date(req.body.scheduledDate);
  }
  if (req.body.scheduledTime !== undefined) {
    updates.scheduledTime = req.body.scheduledTime.trim();
  }
  if (req.body.status !== undefined) {
    updates.status = req.body.status;
  }
  if (req.body.note !== undefined) {
    updates.note = req.body.note.trim();
  }

  const log = await ReminderLog.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );

  if (!log) {
    return next(new AppError("Reminder log not found", 404));
  }

  res.status(200).json({ log });
});

// DELETE /api/reminder-logs/:id
const deleteReminderLog = asyncHandler(async (req, res, next) => {
  const log = await ReminderLog.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!log) {
    return next(new AppError("Reminder log not found", 404));
  }

  res.status(200).json({ message: "Reminder log deleted" });
});

module.exports = {
  listReminderLogs,
  getReminderLogById,
  createReminderLog,
  updateReminderLog,
  deleteReminderLog,
};
