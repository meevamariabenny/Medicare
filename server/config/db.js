const mongoose = require("mongoose");

// Maps Mongoose numeric readyState values to readable status text
const CONNECTION_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * Returns the current MongoDB connection state as a readable string.
 */
function getDatabaseStatus() {
  return CONNECTION_STATES[mongoose.connection.readyState] || "disconnected";
}

/**
 * Connects to MongoDB using the MONGO_URI environment variable.
 * Never logs the connection string so credentials stay private.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not set in environment variables");
  }

  // Stop buffering commands indefinitely if MongoDB goes unreachable
  mongoose.set("strictQuery", true);

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  const dbName = mongoose.connection.name;
  console.log(`MongoDB connected (database: ${dbName})`);
}

/**
 * Cleanly closes the active MongoDB connection.
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = {
  connectDB,
  disconnectDB,
  getDatabaseStatus,
};
