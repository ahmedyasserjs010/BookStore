import joi from "joi";

export const policyValidation = {
    body: joi.object({
        policyText: joi.string().min(20).max(5000).required().messages({
            'string.base': 'Policy text must be text.',
            'string.empty': 'Policy text cannot be empty.',
            'string.min': 'Policy text must be at least 20 characters long.',
            'string.max': 'Policy text cannot exceed 5000 characters.',
            'any.required': 'Policy text is required.'
        }),
    }).required()
};
