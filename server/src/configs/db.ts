import { env } from "./env";
import mongoose from "mongoose";

mongoose.connection.on("connected", () => {
  console.log("Connected to MongoDB");
});

mongoose.connection.on("error", (err) => {
  console.error("MongoDB connection error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.log("Disconnected from MongoDB");
});

// Cache the connection across serverless invocations.
let connectionPromise: Promise<typeof mongoose> | null = null;

export const getDbConnection = () => {
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(env.MONGODB_URI).catch((err) => {
      connectionPromise = null; // allow retry on next request
      console.error("Failed to connect to MongoDB:", err.message);
      throw err;
    });
  }
  return connectionPromise;
};

// Start connection eagerly, but prevent unhandled rejection crashes in serverless.
export const dbConnection = getDbConnection();
dbConnection.catch(() => {});

export default dbConnection;
