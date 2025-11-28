// src/Utils/Discounts/discountScheduler.utils.js

import cron from "node-cron";
import DiscountSettings from "../../DB/models/DiscountSettings.model.js";
import applyDiscountOnProduct from "./applyDiscount.utils.js";
import restoreExpiredDiscounts from "./restorePrices.utils.js";
import ProductsModel from "../../DB/models/Products.model.js";
import DiscountsModel from "../../DB/models/Discounts.model.js";

/* ============================================================
   ✅ Helper: Build Query for Affected Products
============================================================ */
function buildAffectedProductsQuery(discounts) {
    if (!discounts || discounts.length === 0) return null;

    const conditions = [];

    for (const d of discounts) {
        switch (d.discountType) {
            case "allProducts":
                // If any discount applies to all products → return null (all products)
                return null;

            case "category":
                if (d.category) {
                    conditions.push({ category: d.category });
                }
                break;

            case "subCategory":
                if (d.subCategory) {
                    conditions.push({ subCategory: d.subCategory });
                }
                break;

            case "specificProduct":
                if (d.product) {
                    conditions.push({ _id: d.product });
                }
                break;
        }
    }

    // No conditions → no affected products
    if (conditions.length === 0) return { _id: null };

    return { $or: conditions };
}

/* ============================================================
   ✅ OPTIMIZED: Recalculate ONLY Affected Products
   🚀 Uses Batch Processing + BulkWrite for max performance
============================================================ */
async function recalculateAffectedProducts(affectedDiscounts = null) {
    try {
        const now = new Date();
        const BATCH_SIZE = 500; // ✅ Process 500 products at a time

        // 1️⃣ Get settings + active discounts
        const [settings, activeDiscounts] = await Promise.all([
            DiscountSettings.getSettings(),
            affectedDiscounts || DiscountsModel.find({
                startDate: { $lte: now },
                endDate: { $gte: now },
            }).lean(),
        ]);

        const mode = settings.priorityMode;

        // 2️⃣ No active discounts? Clear all
        if (!activeDiscounts || activeDiscounts.length === 0) {
            const result = await ProductsModel.updateMany(
                { discountAmountProduct: { $gt: 0 } },
                {
                    $set: {
                        discountAmountProduct: 0,
                        priceAfterDiscount: 0
                    }
                }
            );

            if (result.modifiedCount > 0) {
                console.log(`✔ Cleared discounts from ${result.modifiedCount} products`);
            }
            return;
        }

        // 3️⃣ Build query for affected products
        const activeDiscountQuery = buildAffectedProductsQuery(activeDiscounts);

        let query = {};

        // If activeDiscountQuery is null, it means "All Products" are affected by an active discount.
        // So we process ALL products.
        if (activeDiscountQuery === null) {
            query = {};
        } else {
            // Otherwise, process:
            // 1. Products affected by active discounts
            // 2. Products that currently have a discount (to remove it if needed)
            query = {
                $or: [
                    { discountAmountProduct: { $gt: 0 } },
                    activeDiscountQuery
                ]
            };
        }

        // 4️⃣ Get total count
        const totalCount = await ProductsModel.countDocuments(query);
        if (totalCount === 0) {
            console.log("⏭ No products found to update");
            return;
        }

        console.log(`🔄 Processing ${totalCount} products in batches of ${BATCH_SIZE}...`);

        // 5️⃣ Process in batches using cursor (memory-efficient)
        let processedCount = 0;
        let updatedCount = 0;
        let bulkOps = [];

        const cursor = ProductsModel.find(query)
            .select('_id name price category subCategory discountAmountProduct priceAfterDiscount')
            .lean()
            .cursor();

        for await (const productLean of cursor) {
            // Convert lean object to mongoose doc for applyDiscount
            const productDoc = new ProductsModel(productLean);
            const beforeDiscount = productLean.discountAmountProduct;
            const beforePrice = productLean.priceAfterDiscount;

            await applyDiscountOnProduct(productDoc, {
                discounts: activeDiscounts,
                mode,
            });

            // Only update if values changed
            if (productDoc.priceAfterDiscount !== beforePrice ||
                productDoc.discountAmountProduct !== beforeDiscount) {

                bulkOps.push({
                    updateOne: {
                        filter: { _id: productDoc._id },
                        update: {
                            $set: {
                                discountAmountProduct: productDoc.discountAmountProduct,
                                priceAfterDiscount: productDoc.priceAfterDiscount,
                            }
                        }
                    }
                });
            }

            processedCount++;

            // ✅ Execute batch when limit reached
            if (bulkOps.length >= BATCH_SIZE) {
                await ProductsModel.bulkWrite(bulkOps, { ordered: false });
                updatedCount += bulkOps.length;
                console.log(`  ⏳ Progress: ${processedCount}/${totalCount} processed, ${updatedCount} updated`);
                bulkOps = [];
            }
        }

        // 6️⃣ Execute remaining operations
        if (bulkOps.length > 0) {
            await ProductsModel.bulkWrite(bulkOps, { ordered: false });
            updatedCount += bulkOps.length;
        }

        console.log(`✅ Completed: ${processedCount} processed, ${updatedCount} updated`);

    } catch (error) {
        console.error("🔥 Error in recalculateAffectedProducts():", error);
    }
}

/* ============================================================
   ⚡ 1) Re-apply discounts on server startup
============================================================ */
async function applyDiscountsOnStartup() {
    try {
        console.log("🔄 Server Start — Recalculating active discounts...");
        await recalculateAffectedProducts();
        console.log("✔ Initial discount recalculation done");
    } catch (error) {
        console.error("🔥 Error applying discounts on startup:", error);
    }
}

/* ============================================================
   ⚡ 2) OPTIMIZED CRON JOB — runs every 5 minutes
   🚀 Only recalculates when discounts actually change
============================================================ */
function startDiscountScheduler() {
    console.log("⏳ Discount Scheduler Started (Every 5 minutes)");

    cron.schedule("*/5 * * * *", async () => {
        try {
            const now = new Date();
            const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

            // 1️⃣ ✅ Check for changes FIRST (count only - fast)
            // Fix: Check for ANY expired discount that still exists (removed 5 min window check)
            const [expiredCount, newCount] = await Promise.all([
                DiscountsModel.countDocuments({
                    endDate: { $lt: now }
                }),
                DiscountsModel.countDocuments({
                    startDate: { $lte: now, $gt: fiveMinutesAgo }
                })
            ]);

            // ⚡ Early exit if no changes
            if (expiredCount === 0 && newCount === 0) {
                console.log("⏭ No discount changes detected — skipping recalculation");
                return;
            }

            console.log(`📊 Detected: ${expiredCount} expired, ${newCount} new discounts`);

            // 2️⃣ Delete expired discounts
            if (expiredCount > 0) {
                const deletedInfo = await restoreExpiredDiscounts();
                console.log(`🧹 Cleaned ${deletedInfo.deletedCount} expired discounts`);
            }

            // 3️⃣ Recalculate affected products only
            await recalculateAffectedProducts();

        } catch (error) {
            console.error("🔥 Discount Scheduler Error:", error);
        }
    });
}

/* ============================================================
   ⚡ 3) Manual Trigger (used after create/delete discount)
============================================================ */
async function triggerDiscountRecalculation() {
    console.log("🔄 Manual recalculation triggered...");
    await recalculateAffectedProducts();
}

/* ============================================================
   EXPORTS
============================================================ */
export default {
    applyDiscountsOnStartup,
    startDiscountScheduler,
    triggerDiscountRecalculation,
};