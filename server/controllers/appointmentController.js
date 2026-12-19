const Appointment = require("../models/Appointment");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { APPOINTMENT_STATUSES } = require("../middleware/validate");

// Picks only user-editable fields so ownership (user) can never be overwritten
function pickAppointmentFields(body) {
  const allowed = {};

  if (body.title !== undefined) {
    allowed.title = body.title.trim();
  }
  if (body.providerName !== undefined) {
    allowed.providerName = body.providerName.trim();
  }
  if (body.location !== undefined) {
    allowed.location = body.location.trim();
  }
  if (body.appointmentDate !== undefined) {
    allowed.appointmentDate = new Date(body.appointmentDate);
  }
  if (body.appointmentTime !== undefined) {
    allowed.appointmentTime = body.appointmentTime.trim();
  }
  if (body.notes !== undefined) {
    allowed.notes = body.notes.trim();
  }
  if (body.status !== undefined) {
    allowed.status = body.status;
  }

  return allowed;
}

// GET /api/appointments
const listAppointments = asyncHandler(async (req, res) => {
  const filter = { user: req.user.id };

  if (req.query.status && APPOINTMENT_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const appointments = await Appointment.find(filter).sort({
    appointmentDate: 1,
    appointmentTime: 1,
  });

  res.status(200).json({ appointments });
});

// GET /api/appointments/:id
const getAppointmentById = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!appointment) {
    return next(new AppError("Appointment not found", 404));
  }

  res.status(200).json({ appointment });
});

// POST /api/appointments
const createAppointment = asyncHandler(async (req, res) => {
  const payload = pickAppointmentFields(req.body);
  const appointment = await Appointment.create({
    ...payload,
    user: req.user.id,
  });

  res.status(201).json({ appointment });
});

// PUT /api/appointments/:id
const updateAppointment = asyncHandler(async (req, res, next) => {
  const updates = pickAppointmentFields(req.body);

  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );

  if (!appointment) {
    return next(new AppError("Appointment not found", 404));
  }

  res.status(200).json({ appointment });
});

// DELETE /api/appointments/:id
const deleteAppointment = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!appointment) {
    return next(new AppError("Appointment not found", 404));
  }

  res.status(200).json({ message: "Appointment deleted" });
});

module.exports = {
  listAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};
