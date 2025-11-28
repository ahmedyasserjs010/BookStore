    import DiscountSettings, { discountModeEnum } from "../../DB/models/DiscountSettings.model.js";
    import DiscountsModel, { discountEnum, discountValueEnum } from "../../DB/models/Discounts.model.js";

    function computePercent(price, discountDoc) {
        if (discountDoc.discountValueType === discountValueEnum.percent) {
            return discountDoc.discountValue;
        }
        // Handle division by zero edge case just in case price is 0
        if (price === 0) return 0;
        return (discountDoc.discountValue / price) * 100;
    }

    function finalPrice(price, percent) {
        return price - (price * percent) / 100;
    }

    function pickBestDiscountForProduct({ productDoc, discounts, mode }) {
        if (!discounts || discounts.length === 0) {
            return { bestPercent: 0, bestPrice: 0 };
        }

        // 1. Filter Applicable Discounts only
        const applicable = [];

        for (const d of discounts) {
            switch (d.discountType) {
                case discountEnum.allProducts:
                    applicable.push(d);
                    break;

                case discountEnum.category:
                    if (d.category?.toString() === productDoc.category.toString()) {
                        applicable.push(d);
                    }
                    break;

                case discountEnum.subCategory:
                    if (d.subCategory?.toString() === productDoc.subCategory.toString()) {
                        applicable.push(d);
                    }
                    break;

                case discountEnum.specificProduct:
                    if (d.product?.toString() === productDoc._id.toString()) {
                        applicable.push(d);
                    }
                    break;
            }
        }

        if (applicable.length === 0) {
            return { bestPercent: 0, bestPrice: 0 };
        }

        let bestPercent = 0;
        let bestPrice = productDoc.price;

        /* ============================================================
        🟦 ClosestDiscountWins (Hierarchy Based)
        Specific > SubCategory > Category > All
        ============================================================= */
        if (mode === discountModeEnum.ClosestDiscountWins) {
            const hierarchy = [
                discountEnum.specificProduct, // Highest Priority
                discountEnum.subCategory,
                discountEnum.category,
                discountEnum.allProducts,     // Lowest Priority
            ];

            for (const type of hierarchy) {
                // Find the first matching discount in the hierarchy chain
                const found = applicable.find(d => d.discountType === type);
                if (found) {
                    const p = computePercent(productDoc.price, found);
                    bestPercent = p;
                    bestPrice = finalPrice(productDoc.price, p);
                    break; // Stop looking once the closest hierarchy is found
                }
            }
        }

        /* ============================================================
        🟥 HighestDiscountWins (Best Value Based)
        Scans all applicable discounts and picks the one saving most money
        ============================================================= */
        else if (mode === discountModeEnum.HighestDiscountWins) {
            for (const d of applicable) {
                const p = computePercent(productDoc.price, d);
                
                // If this discount offers a higher percentage, take it
                if (p > bestPercent) {
                    bestPercent = p;
                    bestPrice = finalPrice(productDoc.price, p);
                }
            }
        }

        // Rounding to 2 decimal places for clean database storage
        bestPercent = Math.round(bestPercent * 100) / 100;
        bestPrice = Math.round(bestPrice * 100) / 100;

        // Safety: ensure price doesn't go negative
        if (bestPrice < 0) bestPrice = 0;

        return { bestPercent, bestPrice };
    }

    export default async function applyDiscountOnProduct(productDoc, options = {}) {
        if (!productDoc.price || productDoc.price <= 0) {
            productDoc.discountAmountProduct = 0;
            productDoc.priceAfterDiscount = 0;
            return;
        }

        const now = new Date();

        const discounts =
            options.discounts ||
            (await DiscountsModel.find({
                startDate: { $lte: now },
                endDate: { $gte: now },
            }).lean());

        if (!discounts || discounts.length === 0) {
            productDoc.discountAmountProduct = 0;
            productDoc.priceAfterDiscount = 0;
            return;
        }

        const mode =
            options.mode ||
            (await DiscountSettings.getSettings()).priorityMode ||
            discountModeEnum.ClosestDiscountWins;

        const { bestPercent, bestPrice } = pickBestDiscountForProduct({
            productDoc,
            discounts,
            mode,
        });

        productDoc.discountAmountProduct = bestPercent;
        productDoc.priceAfterDiscount = bestPercent > 0 ? bestPrice : 0;
    }