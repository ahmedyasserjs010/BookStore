// src/Modules/QuestionsAnswers/QuestionsAnswers.validation.js

import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";

// Validation for Creating (Both fields are REQUIRED)
export const createQAValidation = {
    body: joi.object({
        question: joi.string().min(5).max(500).required().messages({
            'string.base': 'Question must be a string.',
            'string.empty': 'Question cannot be empty.',
            'string.min': 'Question must be at least 5 characters long.',
            'string.max': 'Question cannot exceed 500 characters.',
            'any.required': 'Question is required.'
        }),
        answer: joi.string().min(5).max(5000).required().messages({
            'string.base': 'Answer must be a string.',
            'string.empty': 'Answer cannot be empty.',
            'string.min': 'Answer must be at least 5 characters long.',
            'string.max': 'Answer cannot exceed 5000 characters.',
            'any.required': 'Answer is required.'
        }),
    // يجب أن يكون هناك حقل واحد على الأقل للتحديث
    }).required()
};

// Validation for Updating (Both fields are OPTIONAL) ✨ التعديل هنا
export const updateQAValidation = {
    body: joi.object({
        question: joi.string().min(5).max(500).optional().messages({ // ✨ أصبح اختياري
            'string.base': 'Question must be a string.',
            'string.empty': 'Question cannot be empty.',
            'string.min': 'Question must be at least 5 characters long.',
            'string.max': 'Question cannot exceed 500 characters.'
        }),
        answer: joi.string().min(5).max(5000).optional().messages({ // ✨ أصبح اختياري
            'string.base': 'Answer must be a string.',
            'string.empty': 'Answer cannot be empty.',
            'string.min': 'Answer must be at least 5 characters long.',
            'string.max': 'Answer cannot exceed 5000 characters.'
        }),
    })
    // يمكن إضافة .min(1) هنا للتأكد من إرسال حقل واحد على الأقل، لكن نكتفي حالياً بجعلهما اختياريين
    .or('question', 'answer') // ✨ للتأكد من إرسال "question" أو "answer" على الأقل لتجنب طلبات التحديث الفارغة
    .required()
};