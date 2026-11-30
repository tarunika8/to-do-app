import mongoose from "mongoose";
import dotenv from "dotenv"; // dotenv reads the variables stored in our .env file.

dotenv.config(); // config() loads them into process.env

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully!");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

export default connectDB;