// src/Utils/Discounts/restorePrices.utils.js

import DiscountsModel from "../../DB/models/Discounts.model.js";

/* ============================================================
   ✅ Remove expired discounts + Return detailed info
   🚀 OPTIMIZED: Uses single query with aggregation
============================================================ */
export default async function restoreExpiredDiscounts() {
    try {
        const now = new Date();

        // ✅ OPTIMIZED: Get expired discounts info BEFORE deleting
        // Using aggregation to get structured data efficiently
        const expiredDiscounts = await DiscountsModel.aggregate([
            {
                $match: {
                    endDate: { $lt: now }
                }
            },
            {
                $project: {
                    _id: 1,
                    discountType: 1,
                    category: 1,
                    subCategory: 1,
                    product: 1,
                    discountValue: 1,
                    discountValueType: 1,
                }
            }
        ]);

        if (expiredDiscounts.length === 0) {
            return {
                deletedCount: 0,
                affectedDiscounts: []
            };
        }

        // Delete expired discounts
        const result = await DiscountsModel.deleteMany({
            endDate: { $lt: now }
        });

        console.log(`🧹 Removed ${result.deletedCount} expired discounts`);

        return {
            deletedCount: result.deletedCount,
            affectedDiscounts: expiredDiscounts
        };

    } catch (error) {
        console.error("🔥 Error in restoreExpiredDiscounts():", error);
        return {
            deletedCount: 0,
            affectedDiscounts: []
        };
    }
}

/* ============================================================
   ✅ Helper: Get IDs of products affected by discounts
   🎯 Used to target specific products for recalculation
============================================================ */
export function getAffectedProductIds(discounts) {
    if (!discounts || discounts.length === 0) return [];

    const productIds = new Set();

    for (const d of discounts) {
        if (d.discountType === "specificProduct" && d.product) {
            productIds.add(d.product.toString());
        }
    }

    return Array.from(productIds);
}

/* ============================================================
   ✅ Helper: Get categories/subcategories affected
============================================================ */
export function getAffectedCategories(discounts) {
    if (!discounts || discounts.length === 0) return { categories: [], subCategories: [] };

    const categories = new Set();
    const subCategories = new Set();

    for (const d of discounts) {
        if (d.discountType === "category" && d.category) {
            categories.add(d.category.toString());
        }
        if (d.discountType === "subCategory" && d.subCategory) {
            subCategories.add(d.subCategory.toString());
        }
    }

    return {
        categories: Array.from(categories),
        subCategories: Array.from(subCategories)
    };
}

/* ============================================================
   ✅ NEW: Check if a discount type affects all products
============================================================ */
export function hasGlobalDiscount(discounts) {
    if (!discounts || discounts.length === 0) return false;
    return discounts.some(d => d.discountType === "allProducts");
}