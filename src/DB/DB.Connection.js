import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log(`MongoDB Connected seccessfully ✅ `);
    } catch (error) {
        console.log(error);
        console.log(`MongoDB Connection Failed ❌ `);
        process.exit(1);
    }
};

export default connectDB;