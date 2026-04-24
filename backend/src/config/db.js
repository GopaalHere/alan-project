import mongoose from "mongoose";

const connectDB = async (uri) => {
  if (!uri) {
    throw new Error("MONGODB_URI is not provided");
  }

  try {
    const conn = await mongoose.connect(uri, {
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

export default connectDB;
