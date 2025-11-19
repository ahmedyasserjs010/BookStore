// src/Utils/Discounts/applyDiscountsModel.utils.js

import DiscountSettings, { discountModeEnum } from "../../DB/models/DiscountSettings.model.js";
import DiscountsModel, { discountEnum, discountValueEnum } from "../../DB/models/Discounts.model.js";

function computePercent(price, discountDoc) {
    if (discountDoc.discountValueType === discountValueEnum.percent) {
        return discountDoc.discountValue;
    }
    return (discountDoc.discountValue / price) * 100;
}

function finalPrice(price, percent) {
    return price - (price * percent) / 100;
}

function pickBestDiscountForProduct({ productDoc, discounts, mode }) {
    if (!discounts || discounts.length === 0) {
        return { bestPercent: 0, bestPrice: 0 };
    }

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
       🟦 ClosestDiscountWins
    ============================================================= */
    if (mode === discountModeEnum.ClosestDiscountWins) {
        const hierarchy = [
            discountEnum.specificProduct, // Closest
            discountEnum.subCategory,
            discountEnum.category,
            discountEnum.allProducts,
        ];

        for (const type of hierarchy) {
            const found = applicable.find(d => d.discountType === type);
            if (found) {
                const p = computePercent(productDoc.price, found);
                bestPercent = p;
                bestPrice = finalPrice(productDoc.price, p);
                break;
            }
        }
    }

    /* ============================================================
       🟥 HighestDiscountWins
    ============================================================= */
    else if (mode === discountModeEnum.HighestDiscountWins) {
        for (const d of applicable) {
            const p = computePercent(productDoc.price, d);
            if (p > bestPercent) {
                bestPercent = p;
                bestPrice = finalPrice(productDoc.price, p);
            }
        }
    }

    /* ============================================================
       🟧 MixedMode - ✅ FIXED: Prefer lower price (better for customer)
    ============================================================= */
    else if (mode === discountModeEnum.MixedMode) {
        // A) Find closest discount
        const hierarchy = [
            discountEnum.specificProduct,
            discountEnum.subCategory,
            discountEnum.category,
            discountEnum.allProducts,
        ];

        let closestPercent = 0;
        let closestPrice = productDoc.price;

        for (const type of hierarchy) {
            const found = applicable.find(d => d.discountType === type);
            if (found) {
                closestPercent = computePercent(productDoc.price, found);
                closestPrice = finalPrice(productDoc.price, closestPercent);
                break;
            }
        }

        // B) Find highest discount
        let highestPercent = 0;
        let highestPrice = productDoc.price;

        for (const d of applicable) {
            const p = computePercent(productDoc.price, d);
            if (p > highestPercent) {
                highestPercent = p;
                highestPrice = finalPrice(productDoc.price, p);
            }
        }

        // C) ✅ FIXED: Choose lower price (better deal for customer)
        // In case of tie, prefer closest (better business logic)
        if (closestPrice < highestPrice) {
            bestPercent = closestPercent;
            bestPrice = closestPrice;
        } else if (closestPrice === highestPrice) {
            // ✅ Tie: prefer closest discount
            bestPercent = closestPercent;
            bestPrice = closestPrice;
        } else {
            bestPercent = highestPercent;
            bestPrice = highestPrice;
        }
    }

    bestPercent = Math.round(bestPercent * 100) / 100;
    bestPrice = Math.round(bestPrice * 100) / 100;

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