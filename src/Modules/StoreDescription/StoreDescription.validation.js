// src/Modules/StoreDescription/StoreDescription.validation.js

import joi from "joi";
// نفترض أن generalFields مستوردة من مكان آخر
import { generalFields } from "../../Middlewares/validation.middleware.js"; 

// التحقق لعملية إنشاء/تحديث الوصف (يجب أن يكون النص موجوداً عند الإرسال)
export const descriptionValidation = {
    body: joi.object({
        descriptionText: joi.string().min(20).max(5000).required().messages({
            'string.base': 'Description must be text.',
            'string.empty': 'Description cannot be empty.',
            'string.min': 'Description must be at least 20 characters long.',
            'string.max': 'Description cannot exceed 5000 characters.',
            'any.required': 'Description text is required.'
        }),
    }).required()
};