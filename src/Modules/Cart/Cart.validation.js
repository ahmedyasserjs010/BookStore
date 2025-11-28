import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";

/* ============================================================
   ✔ ADD TO CART VALIDATION
============================================================ */
export const addToCartValidation = {
    body: joi.object({
        productId: generalFields.id.required(),
        quantity: joi.number().integer().min(1).default(1),
    }).required(),
};

/* ============================================================
   ✔ UPDATE CART VALIDATION
============================================================ */
export const updateCartValidation = {
    body: joi.object({
        productId: generalFields.id.required(),
        quantity: joi.number().integer().min(1).required(),
    }).required(),
};

/* ============================================================
   ✔ REMOVE FROM CART VALIDATION
============================================================ */
export const removeFromCartValidation = {
    params: joi.object({
        productId: generalFields.id.required()
    }).required()
};
