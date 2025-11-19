import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";

export const createSubCategoryValidation = {
    body: joi.object({
        name: generalFields.categoryName.required(),
        categoryName: generalFields.categoryName.required()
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

