import joi from "joi";

export const termsValidation = {
    body: joi.object({
        termsText: joi.string().min(20).max(5000).required().messages({
            'string.base': 'Terms text must be text.',
            'string.empty': 'Terms text cannot be empty.',
            'string.min': 'Terms text must be at least 20 characters long.',
            'string.max': 'Terms text cannot exceed 5000 characters.',
            'any.required': 'Terms text is required.'
        }),
    }).required()
};
