// src/Modules/Discount/Discount.validation.js
import joi from "joi";
import { discountEnum, discountValueEnum } from "../../DB/models/Discounts.model.js";

// ✅ Improved pattern - validates proper date ranges
const dateTimePattern = /^(0?[1-9]|1[0-2])\/(0?[1-9]|[12][0-9]|3[01])\/\d{4}\s+(0?[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;

function parseFrontendDateTime(dateTimeStr) {
    if (typeof dateTimeStr !== "string") return null;
    
    const [datePart, timePart] = dateTimeStr.trim().split(" ");
    if (!datePart || !timePart) return null;
    
    const [month, day, year] = datePart.split("/").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    
    if ([month, day, year, hour, minute].some((n) => Number.isNaN(n))) return null;
    
    // ✅ Validate ranges
    if (month < 1 || month > 12) return null;
    if (day < 1 || day > 31) return null;
    if (hour < 0 || hour > 23) return null;
    if (minute < 0 || minute > 59) return null;
    
    const date = new Date(year, month - 1, day, hour, minute, 0);
    
    // ✅ Check if date is valid (e.g., not Feb 30)
    if (date.getMonth() !== month - 1) return null;
    
    return date;
}

export const createDiscountValidation = {
    body: joi
        .object({
            discountType: joi
                .string()
                .valid(...Object.values(discountEnum))
                .required(),

            categoryName: joi.string().trim().lowercase(),
            subCategoryName: joi.string().trim().lowercase(),
            productName: joi.string().trim().lowercase(),

            discountValue: joi.number().min(1).required(),

            discountValueType: joi
                .string()
                .valid(discountValueEnum.percent, discountValueEnum.amount)
                .required(),

            startDate: joi.string().pattern(dateTimePattern).required(),
            endDate: joi.string().pattern(dateTimePattern).required(),
        })
        .custom((value, helpers) => {
            const {
                discountType,
                categoryName,
                subCategoryName,
                productName,
                startDate,
                endDate,
                discountValue,
                discountValueType
            } = value;

            /* ======================================
                🔥 VALIDATE discountValue
            ====================================== */
            
            // ✅ Percent cannot exceed 100%
            if (discountValueType === discountValueEnum.percent && discountValue > 100) {
                return helpers.message("❌ Percent discount cannot exceed 100%");
            }

            /* ======================================
                🔥 VALIDATE discountType Rules
            ====================================== */

            // 1️⃣ allProducts
            if (discountType === discountEnum.allProducts) {
                if (categoryName || subCategoryName || productName) {
                    return helpers.message(
                        "❌ No category/subCategory/product allowed for allProducts"
                    );
                }
            }

            // 2️⃣ category
            if (discountType === discountEnum.category) {
                if (!categoryName) {
                    return helpers.message("❌ categoryName required for category discount");
                }
                if (subCategoryName || productName) {
                    return helpers.message(
                        "❌ subCategoryName/productName NOT allowed for category discount"
                    );
                }
            }

            // 3️⃣ subCategory
            if (discountType === discountEnum.subCategory) {
                if (!subCategoryName) {
                    return helpers.message("❌ subCategoryName required for subCategory discount");
                }
                if (categoryName || productName) {
                    return helpers.message(
                        "❌ categoryName/productName NOT allowed for subCategory discount"
                    );
                }
            }

            // 4️⃣ specificProduct
            if (discountType === discountEnum.specificProduct) {
                if (!productName) {
                    return helpers.message("❌ productName required for specificProduct discount");
                }
                if (categoryName || subCategoryName) {
                    return helpers.message(
                        "❌ categoryName/subCategoryName NOT allowed for specificProduct discount"
                    );
                }
            }

            /* ======================================
                🔥 DATE validation
            ====================================== */
            const start = parseFrontendDateTime(startDate);
            const end = parseFrontendDateTime(endDate);

            if (!start || !end || isNaN(start.getTime()) || isNaN(end.getTime())) {
                return helpers.message("❌ Invalid date format, use: MM/DD/YYYY HH:MM");
            }

            if (end <= start) {
                return helpers.message("❌ endDate must be AFTER startDate");
            }

            // ✅ Prevent creating discounts that are already expired
            const now = new Date();
            if (end < now) {
                return helpers.message("❌ Cannot create discount with past endDate");
            }

            // ✅ Optional: Warn if startDate is too far in the past
            const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
            if (start < oneHourAgo) {
                return helpers.message("⚠️ Warning: startDate is in the past");
            }

            return value;
        })
        .required(),
};

export const deleteDiscountValidation = {
    params: joi
        .object({
            id: joi.string().length(24).required(),
        })
        .required(),
};