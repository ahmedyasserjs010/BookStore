import mongoose from "mongoose";

const SliderSchema = new mongoose.Schema(
    {
        url: [{
            type: String,
            required: true,
        }],
        public_id: [{
            type: String,
            required: true,
        }],
        name: {
            type: String,
            default: "Slider Image"
        },
        order: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

export default mongoose.model("Slider", SliderSchema);
