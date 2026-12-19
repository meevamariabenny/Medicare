const mongoose = require("mongoose");

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// Personal log recording whether a scheduled reminder was taken, skipped, or missed.
// Keeps a snapshot of medicineName so history remains readable if a reminder is deleted.
const reminderLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner user is required"],
      index: true,
    },
    reminder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicineReminder",
      default: null,
      index: true,
    },
    medicineName: {
      type: String,
      required: [true, "Medicine name snapshot is required"],
      trim: true,
      maxlength: [150, "Medicine name cannot exceed 150 characters"],
    },
    scheduledDate: {
      type: Date,
      required: [true, "Scheduled date is required"],
    },
    scheduledTime: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator: (value) => value === "" || TIME_PATTERN.test(value),
        message: "Scheduled time must use HH:MM (24-hour) format",
      },
    },
    status: {
      type: String,
      enum: ["taken", "skipped", "missed"],
      required: [true, "Reminder status is required"],
      index: true,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Note cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
  }
);

reminderLogSchema.index({ user: 1, scheduledDate: -1, createdAt: -1 });

module.exports = mongoose.model("ReminderLog", reminderLogSchema);
