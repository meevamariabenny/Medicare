const path = require("path");
// Load environment variables from server/.env regardless of working directory
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const { connectDB, disconnectDB, getDatabaseStatus } = require("./config/db");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const authRoutes = require("./routes/authRoutes");
const reminderRoutes = require("./routes/reminderRoutes");
const reminderLogRoutes = require("./routes/reminderLogRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// Read configuration from environment variables with safe local defaults
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Middleware
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());

// Health-check endpoint reporting API and database connection status
app.get("/api/health", (req, res) => {
  const databaseStatus = getDatabaseStatus();

  res.status(200).json({
    status: "ok",
    service: "medicare-api",
    message: "MediCare backend is running",
    database: databaseStatus,
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes (register and login are public; /me is protected)
app.use("/api/auth", authRoutes);

// Protected core resource routes (all require authentication via requireAuth)
app.use("/api/reminders", reminderRoutes);
app.use("/api/reminder-logs", reminderLogRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Handle unknown routes and centralized errors
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Connects to MongoDB first, then starts the HTTP server.
 * Exits with a non-zero code if the database cannot be reached.
 */
async function startServer() {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`MediCare server listening on http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log("Shutting down MediCare server...");
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

// Only start listening when this file is run directly (makes testing easier later)
if (require.main === module) {
  startServer();
}

module.exports = app;
