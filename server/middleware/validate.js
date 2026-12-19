const mongoose = require("mongoose");
const AppError = require("../utils/AppError");

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REMINDER_STATUSES = ["active", "paused"];
const LOG_STATUSES = ["taken", "skipped", "missed"];
const APPOINTMENT_STATUSES = ["upcoming", "completed", "cancelled"];

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidTime(value) {
  return typeof value === "string" && TIME_PATTERN.test(value.trim());
}

function isValidDateInput(value) {
  if (value === undefined || value === null || value === "") {
    return false;
  }

  if (typeof value === "string" && DATE_ONLY_PATTERN.test(value.trim())) {
    const parsed = new Date(`${value.trim()}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime());
  }

  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}

/**
 * Validates that a route param (default: :id) is a valid MongoDB ObjectId.
 */
function validateObjectIdParam(paramName = "id") {
  return function checkObjectId(req, res, next) {
    const value = req.params[paramName];

    if (!mongoose.isValidObjectId(value)) {
      return next(new AppError(`Invalid ${paramName}`, 400));
    }

    return next();
  };
}

/**
 * Validates body for creating or updating a MedicineReminder entry.
 * Preserves schedule and instruction text exactly as entered by the user.
 */
function validateReminderPayload({ partial = false } = {}) {
  return function checkReminder(req, res, next) {
    if (!isPlainObject(req.body)) {
      return next(new AppError("Request body must be a JSON object", 400));
    }

    const errors = [];
    const {
      medicineName,
      dosageInstructions,
      scheduleText,
      reminderTimes,
      startDate,
      endDate,
      notes,
      status,
    } = req.body;

    if (!partial || medicineName !== undefined) {
      if (!isNonEmptyString(medicineName) || medicineName.length > 150) {
        errors.push(
          "medicineName is required and must be a string up to 150 characters"
        );
      }
    }

    if (
      dosageInstructions !== undefined &&
      (typeof dosageInstructions !== "string" || dosageInstructions.length > 300)
    ) {
      errors.push("dosageInstructions must be a string up to 300 characters");
    }

    if (!partial || scheduleText !== undefined) {
      if (!isNonEmptyString(scheduleText) || scheduleText.length > 300) {
        errors.push(
          "scheduleText is required and must be a string up to 300 characters"
        );
      }
    }

    if (!partial || reminderTimes !== undefined) {
      if (
        !Array.isArray(reminderTimes) ||
        reminderTimes.length === 0 ||
        reminderTimes.length > 12 ||
        !reminderTimes.every(isValidTime)
      ) {
        errors.push(
          "reminderTimes must be an array of 1 to 12 times in HH:MM (24-hour) format"
        );
      }
    }

    if (startDate !== undefined && startDate !== null && startDate !== "") {
      if (!isValidDateInput(startDate)) {
        errors.push("startDate must be a valid date (for example YYYY-MM-DD)");
      }
    }

    if (endDate !== undefined && endDate !== null && endDate !== "") {
      if (!isValidDateInput(endDate)) {
        errors.push("endDate must be a valid date (for example YYYY-MM-DD)");
      }
    }

    if (
      startDate !== undefined &&
      startDate !== null &&
      startDate !== "" &&
      endDate !== undefined &&
      endDate !== null &&
      endDate !== "" &&
      isValidDateInput(startDate) &&
      isValidDateInput(endDate)
    ) {
      if (new Date(endDate).getTime() < new Date(startDate).getTime()) {
        errors.push("endDate cannot be earlier than startDate");
      }
    }

    if (
      notes !== undefined &&
      (typeof notes !== "string" || notes.length > 500)
    ) {
      errors.push("notes must be a string up to 500 characters");
    }

    if (status !== undefined && !REMINDER_STATUSES.includes(status)) {
      errors.push(`status must be one of: ${REMINDER_STATUSES.join(", ")}`);
    }

    if (errors.length > 0) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors,
      });
    }

    return next();
  };
}

/**
 * Validates body for updating a reminder's status (active / paused).
 */
function validateReminderStatus(req, res, next) {
  if (!isPlainObject(req.body)) {
    return next(new AppError("Request body must be a JSON object", 400));
  }

  const { status } = req.body;
  if (!REMINDER_STATUSES.includes(status)) {
    return res.status(400).json({
      error: "Validation failed",
      details: [`status must be one of: ${REMINDER_STATUSES.join(", ")}`],
    });
  }

  return next();
}

/**
 * Validates body for creating or updating a ReminderLog entry.
 */
function validateReminderLogPayload({ partial = false } = {}) {
  return function checkReminderLog(req, res, next) {
    if (!isPlainObject(req.body)) {
      return next(new AppError("Request body must be a JSON object", 400));
    }

    const errors = [];
    const { reminderId, scheduledDate, scheduledTime, status, note } = req.body;

    if (!partial) {
      if (!mongoose.isValidObjectId(reminderId)) {
        errors.push("reminderId is required and must be a valid ID");
      }
    }

    if (!partial || scheduledDate !== undefined) {
      if (!isValidDateInput(scheduledDate)) {
        errors.push(
          "scheduledDate is required and must be a valid date (YYYY-MM-DD)"
        );
      }
    }

    if (
      scheduledTime !== undefined &&
      scheduledTime !== "" &&
      !isValidTime(scheduledTime)
    ) {
      errors.push("scheduledTime must be in HH:MM (24-hour) format");
    }

    if (!partial || status !== undefined) {
      if (!LOG_STATUSES.includes(status)) {
        errors.push(`status must be one of: ${LOG_STATUSES.join(", ")}`);
      }
    }

    if (note !== undefined && (typeof note !== "string" || note.length > 500)) {
      errors.push("note must be a string up to 500 characters");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors,
      });
    }

    return next();
  };
}

/**
 * Validates body for creating or updating an Appointment entry.
 */
function validateAppointmentPayload({ partial = false } = {}) {
  return function checkAppointment(req, res, next) {
    if (!isPlainObject(req.body)) {
      return next(new AppError("Request body must be a JSON object", 400));
    }

    const errors = [];
    const {
      title,
      providerName,
      location,
      appointmentDate,
      appointmentTime,
      notes,
      status,
    } = req.body;

    if (!partial || title !== undefined) {
      if (!isNonEmptyString(title) || title.length > 150) {
        errors.push(
          "title is required and must be a string up to 150 characters"
        );
      }
    }

    if (
      providerName !== undefined &&
      (typeof providerName !== "string" || providerName.length > 150)
    ) {
      errors.push("providerName must be a string up to 150 characters");
    }

    if (
      location !== undefined &&
      (typeof location !== "string" || location.length > 250)
    ) {
      errors.push("location must be a string up to 250 characters");
    }

    if (!partial || appointmentDate !== undefined) {
      if (!isValidDateInput(appointmentDate)) {
        errors.push(
          "appointmentDate is required and must be a valid date (YYYY-MM-DD)"
        );
      }
    }

    if (
      appointmentTime !== undefined &&
      appointmentTime !== "" &&
      !isValidTime(appointmentTime)
    ) {
      errors.push("appointmentTime must be in HH:MM (24-hour) format");
    }

    if (
      notes !== undefined &&
      (typeof notes !== "string" || notes.length > 500)
    ) {
      errors.push("notes must be a string up to 500 characters");
    }

    if (status !== undefined && !APPOINTMENT_STATUSES.includes(status)) {
      errors.push(
        `status must be one of: ${APPOINTMENT_STATUSES.join(", ")}`
      );
    }

    if (errors.length > 0) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors,
      });
    }

    return next();
  };
}

/**
 * Validates body for POST /api/auth/register.
 * Never includes the submitted password value in error messages.
 */
function validateRegisterPayload(req, res, next) {
  if (!isPlainObject(req.body)) {
    return next(new AppError("Request body must be a JSON object", 400));
  }

  const errors = [];
  const { name, email, password } = req.body;

  if (!isNonEmptyString(name) || name.trim().length > 100) {
    errors.push("name is required and must be a string up to 100 characters");
  }

  if (
    !isNonEmptyString(email) ||
    email.trim().length > 150 ||
    !EMAIL_PATTERN.test(email.trim())
  ) {
    errors.push("A valid email address is required");
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    errors.push("password must be between 8 and 128 characters");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors,
    });
  }

  return next();
}

/**
 * Validates body for POST /api/auth/login.
 */
function validateLoginPayload(req, res, next) {
  if (!isPlainObject(req.body)) {
    return next(new AppError("Request body must be a JSON object", 400));
  }

  const errors = [];
  const { email, password } = req.body;

  if (!isNonEmptyString(email) || !EMAIL_PATTERN.test(email.trim())) {
    errors.push("A valid email address is required");
  }

  if (typeof password !== "string" || password.length === 0) {
    errors.push("password is required");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors,
    });
  }

  return next();
}

module.exports = {
  REMINDER_STATUSES,
  LOG_STATUSES,
  APPOINTMENT_STATUSES,
  validateObjectIdParam,
  validateRegisterPayload,
  validateLoginPayload,
  validateReminderPayload,
  validateReminderStatus,
  validateReminderLogPayload,
  validateAppointmentPayload,
};
