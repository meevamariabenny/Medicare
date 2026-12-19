const mongoose = require("mongoose");

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// Stores medicine reminder entries exactly as entered by the user.
// MediCare does not generate, alter, or recommend medicines, doses, or schedules.
const medicineReminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner user is required"],
      index: true,
    },
    medicineName: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
      maxlength: [150, "Medicine name cannot exceed 150 characters"],
    },
    dosageInstructions: {
      type: String,
      default: "",
      trim: true,
      maxlength: [300, "Instructions cannot exceed 300 characters"],
    },
    scheduleText: {
      type: String,
      required: [true, "Schedule description is required"],
      trim: true,
      maxlength: [300, "Schedule description cannot exceed 300 characters"],
    },
    reminderTimes: {
      type: [String],
      required: [true, "At least one reminder time is required"],
      validate: [
        {
          validator: (times) =>
            Array.isArray(times) && times.length >= 1 && times.length <= 12,
          message: "Provide between 1 and 12 reminder times",
        },
        {
          validator: (times) =>
            Array.isArray(times) && times.every((t) => TIME_PATTERN.test(t)),
          message: "Each reminder time must use HH:MM (24-hour) format",
        },
      ],
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: ["active", "paused"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

medicineReminderSchema.index({ user: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("MedicineReminder", medicineReminderSchema);
