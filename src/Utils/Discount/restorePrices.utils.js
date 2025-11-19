// src/Utils/Discounts/restorePrices.utils.js

import DiscountsModel from "../../DB/models/Discounts.model.js";

// import Discount. from "../../DB/models/Discounts.model.js";

/* ============================================================
   ✅ Remove expired discounts + Return detailed info
   🚀 Returns: { deletedCount, affectedDiscounts }
============================================================ */
export default async function restoreExpiredDiscounts() {
    try {
        const now = new Date();

        // 1️⃣ جلب الخصومات المنتهية قبل الحذف (عشان نعرف المنتجات المتأثرة)
        const expiredDiscounts = await DiscountsModel.find({
            endDate: { $lt: now }
        }).lean();

        if (expiredDiscounts.length === 0) {
            return {
                deletedCount: 0,
                affectedDiscounts: []
            };
        }

        // 2️⃣ حذف الخصومات المنتهية
        const result = await DiscountsModel.deleteMany({
            endDate: { $lt: now }
        });

        console.log(`🧹 Removed ${result.deletedCount} expired discounts`);

        // 3️⃣ إرجاع معلومات مفصلة للـ Scheduler
        return {
            deletedCount: result.deletedCount,
            affectedDiscounts: expiredDiscounts // ✅ الخصومات اللي اتحذفت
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