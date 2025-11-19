// src/DB/models/Discounts.model.js
import mongoose from "mongoose";

export const discountEnum = {
    category: "category",
    subCategory: "subCategory",
    allProducts: "allProducts",
    specificProduct: "specificProduct" // ✅ جديد
};

export const discountValueEnum = {
    percent: "percent",
    amount: "amount"
};

const DiscountSchema = new mongoose.Schema(
    {
        discountType: {
            type: String,
            enum: Object.values(discountEnum),
            required: true,
            index: true
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            index: true
        },

        subCategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SubCategory",
            index: true
        },

        // ✅ جديد: للـ specific product
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            index: true
        },

        discountValue: {
            type: Number,
            required: true,
        },

        discountValueType: {
            type: String,
            enum: Object.values(discountValueEnum),
            required: true,
        },

        startDate: {
            type: Date,
            required: true,
            index: true
        },

        endDate: {
            type: Date,
            required: true,
            index: true
        }
    },
    { timestamps: true }
);

// ✅ Compound Index للـ Performance
DiscountSchema.index({ startDate: 1, endDate: 1 });
DiscountSchema.index({ discountType: 1, product: 1 });
DiscountSchema.index({ discountType: 1, category: 1 });
DiscountSchema.index({ discountType: 1, subCategory: 1 });

export default mongoose.model("Discount", DiscountSchema);