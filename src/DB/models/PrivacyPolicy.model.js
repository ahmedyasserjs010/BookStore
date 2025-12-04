import mongoose from "mongoose";

const PrivacyPolicySchema = new mongoose.Schema(
    {
        policyText: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true }
);

PrivacyPolicySchema.index({ policyText: "text" });

export default mongoose.model("PrivacyPolicy", PrivacyPolicySchema);
