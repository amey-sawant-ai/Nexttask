import mongoose from "mongoose";

/**
 * Connect to MongoDB with retry-friendly configuration.
 * Logs connection success/failure and returns the connection instance.
 */
const connectDB = async (): Promise<typeof mongoose> => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    console.error("❌ MONGODB_URI is not defined in environment variables");
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
