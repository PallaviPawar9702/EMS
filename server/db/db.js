import mongoose from "mongoose";

const connectToDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log(`MongoDB connected successfully to database: ${mongoose.connection.name}`);
  } catch (error) {
    console.log("MongoDB connection failed:", error.message);
    throw error;
  }
};

export default connectToDatabase;