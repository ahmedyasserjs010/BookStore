// src/DB/models/SubCategory.model.js
import mongoose from "mongoose";

const SubCategorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,       // ✔ unique globally
            trim: true,
            lowercase: true,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,     // ✔ cannot belong to multiple categories
        },
    },
    { timestamps: true }
);

// Indexes
SubCategorySchema.index({ name: 1 }, { unique: true }); // ✔ global unique

// Populate category name automatically
SubCategorySchema.pre(/^find/, function () {
    this.populate("category", "name");
});

export default mongoose.model("SubCategory", SubCategorySchema);
