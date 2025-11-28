import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";

/* ============================================================
   ✔ ADD TO WISHLIST VALIDATION
============================================================ */
export const addToWishlistValidation = {
    body: joi.object({
        productId: generalFields.id.required(),
    }).required(),
};

/* ============================================================
   ✔ REMOVE FROM WISHLIST VALIDATION
============================================================ */
export const removeFromWishlistValidation = {
    params: joi.object({
        productId: generalFields.id.required()
    }).required()
};
