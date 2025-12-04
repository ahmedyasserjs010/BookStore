import joi from "joi";

export const shippingValidation = {
    body: joi.object({
        shippingText: joi.string().min(20).max(5000).required().messages({
            'string.base': 'Shipping text must be text.',
            'string.empty': 'Shipping text cannot be empty.',
            'string.min': 'Shipping text must be at least 20 characters long.',
            'string.max': 'Shipping text cannot exceed 5000 characters.',
            'any.required': 'Shipping text is required.'
        }),
    }).required()
};
