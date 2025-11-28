
//ANCHOR - Last version

import joi from "joi";
import moment from "moment-timezone"; // ✅ استيراد
import { discountEnum, discountValueEnum } from "../../DB/models/Discounts.model.js";

const SYSTEM_TIMEZONE = "Africa/Cairo";

// دالة مساعدة للـ Validation
const parseFrontendDateTime = (dateTimeStr) => {
    // true parameter تعني strict mode parsing
    const date = moment.tz(dateTimeStr, "MM/DD/YYYY HH:mm", SYSTEM_TIMEZONE);
    return date.isValid() ? date.toDate() : null;
};

const dateTimePattern = /^(0?[1-9]|1[0-2])\/(0?[1-9]|[12][0-9]|3[01])\/\d{4}\s+(0?[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;

export const createDiscountValidation = {
    body: joi
        .object({
            // ... نفس الحقول السابقة
            discountType: joi.string().valid(...Object.values(discountEnum)).required(),
            categoryName: joi.string().trim().lowercase(),
            subCategoryName: joi.string().trim().lowercase(),
            productName: joi.string().trim().lowercase(),
            discountValue: joi.number().min(1).required(),
            discountValueType: joi.string().valid(discountValueEnum.percent, discountValueEnum.amount).required(),
            
            startDate: joi.string().pattern(dateTimePattern).required(),
            endDate: joi.string().pattern(dateTimePattern).required(),
        })
        .custom((value, helpers) => {
            const { startDate, endDate, discountType, categoryName, subCategoryName, productName, discountValue, discountValueType } = value;

            // ... (نفس التحقق من القيم والأنواع الموجود سابقاً) ...
             if (discountValueType === discountValueEnum.percent && discountValue > 100) {
                return helpers.message("❌ لا يمكن أن تتجاوز قيمة الخصم بالنسبة المئوية 100%");
            }
             if (discountType === discountEnum.allProducts && (categoryName || subCategoryName || productName)) return helpers.message("❌ خطأ في المدخلات لجميع المنتجات");
             if (discountType === discountEnum.category && !categoryName) return helpers.message("❌ اسم الفئة مطلوب");
             if (discountType === discountEnum.subCategory && !subCategoryName) return helpers.message("❌ اسم الفئة الفرعية مطلوب");
             if (discountType === discountEnum.specificProduct && !productName) return helpers.message("❌ اسم المنتج مطلوب");


            /* ======================================
                🔥 التحقق من التواريخ باستخدام التوقيت المحلي
            ====================================== */
            const start = parseFrontendDateTime(startDate);
            const end = parseFrontendDateTime(endDate);

            if (!start || !end) {
                return helpers.message("❌ صيغة التاريخ غير صالحة.");
            }

            if (end <= start) {
                return helpers.message("❌ يجب أن يكون تاريخ ووقت النهاية بعد تاريخ ووقت البداية.");
            }

            // ✅ "الآن" يجب أن تكون كائن Date عادي (الذي هو Absolute Time)
            const now = new Date(); 
            
            // السماح بفرق دقيقة أو دقيقتين للتأخير في الشبكة
            const bufferTime = 2 * 60 * 1000; 

            if (end.getTime() < (now.getTime() - bufferTime)) {
                return helpers.message("❌ لا يمكن إنشاء خصم بتاريخ ووقت نهاية قد فات.");
            }

            return value;
        })
        .required(),
};

export const deleteDiscountValidation = {
    // ... كما هي
    params: joi.object({ id: joi.string().length(24).required() }).required(),
};
