import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";

// export const createSubCategoryValidation = {
//     body: joi.object({
//         name: generalFields.categoryName.required(),
//         categoryName: generalFields.categoryName.required()
//     }).required()
// };


export const createSubCategoryValidation = {
    body: joi.object({
        // اسم القسم الرئيسي (واحد فقط)
        categoryName: generalFields.categoryName.required(),

        // الأسماء الفرعية (مصفوفة من 1 إلى 5)
        names: joi.array()
            .items(
                joi.string().trim().min(2).max(50).required()
            )
            .min(1) // أقل حاجة 1
            .max(5) // أقصى حاجة 5
            .required()
            .messages({
                "array.min": "You must add at least one sub-category",
                "array.max": "You can create a maximum of 5 sub-categories at once"
            })
    }).required()
};

// للـ update - كل الحاجات optional ✅
export const updateSubCategoryValidation = {
    body: joi.object({
        name: joi.string().trim().min(2).max(50).optional(),
        categoryName: joi.string().trim().min(2).max(50).optional()
    }).min(1), // على الأقل حاجة واحدة لازم تتبعت

    params: joi.object({
        id: generalFields.id.required()
    })
};

