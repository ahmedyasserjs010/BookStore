import mongoose from "mongoose";

const CategoreyModel = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
});

export default mongoose.model("Category", CategoreyModel);