import mongoose from "mongoose";

const TermsOfUseSchema = new mongoose.Schema(
    {
        termsText: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true }
);

TermsOfUseSchema.index({ termsText: "text" });

export default mongoose.model("TermsOfUse", TermsOfUseSchema);
