const mongoose = require("mongoose");

let memoryServer = null;

async function connectDB() {
  let uri = process.env.MONGODB_URI;

  // Optional demo fallback when no Atlas URI is configured (ephemeral data)
  if (!uri && process.env.USE_MEMORY_DB === "true") {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log("Using in-memory MongoDB (data resets when the process restarts)");
  }

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not defined. Set MONGODB_URI (Atlas) or USE_MEMORY_DB=true for demo."
    );
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

module.exports = connectDB;
