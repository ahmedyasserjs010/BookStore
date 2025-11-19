import mongoose from "mongoose";
import { productPreSaveMiddleware } from "../../Middlewares/DiscounMiddleware/productDiscount.middleware.js";

const ProductSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        price: {
            type: Number,
            required: true,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
            index: true, // مهم جداً
        },

        subCategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SubCategory",
            required: true,
            index: true,
        },

        mainQuantity: {
            type: Number,
            required: true,
        },

        quantityToClient: {
            type: Number,
            default: 1,
        },

        images: [
            {
                secure_url: String,
                public_id: String,
            },
        ],

        // يحسب تلقائي من نظام الخصومات
        priceAfterDiscount: {
            type: Number,
            default: 0,
        },

        discountAmountProduct: {
            type: Number, // نسبة الخصم %
            default: 0,
        },
    },
    { timestamps: true }
);

/* ============================================================
   ⚡ INDEXES — Fast Queries
============================================================ */
ProductSchema.index({ name: 1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ category: 1, subCategory: 1 });
ProductSchema.index({ discountAmountProduct: 1 });

/* ============================================================
   ⚡ APPLY DISCOUNT MIDDLEWARE
============================================================ */
productPreSaveMiddleware(ProductSchema);

export default mongoose.model("Product", ProductSchema);
