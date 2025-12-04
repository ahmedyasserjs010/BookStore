import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        // await mongoose.connect("mongodb://127.0.0.1:27017/RioMaxDB");
        console.log(`MongoDB Connected seccessfully ✅ `);
    } catch (error) {
        console.log(error);
        console.log(`MongoDB Connection Failed ❌ `);
        process.exit(1);
    }
};

export default connectDB;