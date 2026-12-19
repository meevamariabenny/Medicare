const MedicineReminder = require("../models/MedicineReminder");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { REMINDER_STATUSES } = require("../middleware/validate");

// Picks only user-editable fields so ownership (user) can never be overwritten
function pickReminderFields(body) {
  const allowed = {};

  if (body.medicineName !== undefined) {
    allowed.medicineName = body.medicineName.trim();
  }
  if (body.dosageInstructions !== undefined) {
    allowed.dosageInstructions = body.dosageInstructions.trim();
  }
  if (body.scheduleText !== undefined) {
    allowed.scheduleText = body.scheduleText.trim();
  }
  if (body.reminderTimes !== undefined) {
    allowed.reminderTimes = body.reminderTimes.map((t) => t.trim());
  }
  if (body.startDate !== undefined) {
    allowed.startDate =
      body.startDate === "" || body.startDate === null
        ? null
        : new Date(body.startDate);
  }
  if (body.endDate !== undefined) {
    allowed.endDate =
      body.endDate === "" || body.endDate === null
        ? null
        : new Date(body.endDate);
  }
  if (body.notes !== undefined) {
    allowed.notes = body.notes.trim();
  }
  if (body.status !== undefined) {
    allowed.status = body.status;
  }

  return allowed;
}

// GET /api/reminders
const listReminders = asyncHandler(async (req, res) => {
  const filter = { user: req.user.id };

  if (req.query.status && REMINDER_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const reminders = await MedicineReminder.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ reminders });
});

// GET /api/reminders/:id
const getReminderById = asyncHandler(async (req, res, next) => {
  const reminder = await MedicineReminder.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!reminder) {
    return next(new AppError("Medicine reminder not found", 404));
  }

  res.status(200).json({ reminder });
});

// POST /api/reminders
const createReminder = asyncHandler(async (req, res) => {
  const payload = pickReminderFields(req.body);
  const reminder = await MedicineReminder.create({
    ...payload,
    user: req.user.id,
  });

  res.status(201).json({ reminder });
});

// PUT /api/reminders/:id
const updateReminder = asyncHandler(async (req, res, next) => {
  const existing = await MedicineReminder.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!existing) {
    return next(new AppError("Medicine reminder not found", 404));
  }

  const updates = pickReminderFields(req.body);

  // Compare effective start/end dates so partial updates cannot create an invalid range
  const effectiveStartDate =
    updates.startDate !== undefined ? updates.startDate : existing.startDate;
  const effectiveEndDate =
    updates.endDate !== undefined ? updates.endDate : existing.endDate;

  if (
    effectiveStartDate &&
    effectiveEndDate &&
    new Date(effectiveEndDate).getTime() < new Date(effectiveStartDate).getTime()
  ) {
    return res.status(400).json({
      error: "Validation failed",
      details: ["endDate cannot be earlier than startDate"],
    });
  }

  Object.assign(existing, updates);
  const reminder = await existing.save();

  res.status(200).json({ reminder });
});

// PATCH /api/reminders/:id/status (pause or resume)
const updateReminderStatus = asyncHandler(async (req, res, next) => {
  const reminder = await MedicineReminder.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: { status: req.body.status } },
    { returnDocument: "after", runValidators: true }
  );

  if (!reminder) {
    return next(new AppError("Medicine reminder not found", 404));
  }

  res.status(200).json({ reminder });
});

// DELETE /api/reminders/:id
const deleteReminder = asyncHandler(async (req, res, next) => {
  const reminder = await MedicineReminder.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!reminder) {
    return next(new AppError("Medicine reminder not found", 404));
  }

  res.status(200).json({ message: "Medicine reminder deleted" });
});

module.exports = {
  listReminders,
  getReminderById,
  createReminder,
  updateReminder,
  updateReminderStatus,
  deleteReminder,
};
