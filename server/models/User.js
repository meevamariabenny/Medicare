const mongoose = require("mongoose");

// Standard authenticated user model.
// Intentionally has no doctor/admin roles — each user manages only their own records.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [150, "Email cannot exceed 150 characters"],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false, // Never return password hashes in queries by default
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
