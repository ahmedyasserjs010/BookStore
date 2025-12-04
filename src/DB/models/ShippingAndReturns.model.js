import mongoose from "mongoose";

const ShippingAndReturnsSchema = new mongoose.Schema(
    {
        shippingText: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true }
);

ShippingAndReturnsSchema.index({ shippingText: "text" });

export default mongoose.model("ShippingAndReturns", ShippingAndReturnsSchema);
