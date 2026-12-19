const mongoose = require("mongoose");

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// Personal appointment reminder entry owned by a single user.
const appointmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner user is required"],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Appointment title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    providerName: {
      type: String,
      default: "",
      trim: true,
      maxlength: [150, "Provider name cannot exceed 150 characters"],
    },
    location: {
      type: String,
      default: "",
      trim: true,
      maxlength: [250, "Location cannot exceed 250 characters"],
    },
    appointmentDate: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    appointmentTime: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator: (value) => value === "" || TIME_PATTERN.test(value),
        message: "Appointment time must use HH:MM (24-hour) format",
      },
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: ["upcoming", "completed", "cancelled"],
      default: "upcoming",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

appointmentSchema.index({ user: 1, appointmentDate: 1, status: 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
