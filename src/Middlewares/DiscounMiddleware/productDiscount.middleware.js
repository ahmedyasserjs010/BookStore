// src/Middlewares/DiscounMiddleware/productDiscount.middleware.js

import applyDiscountOnProduct from "../../Utils/Discount/applyDiscount.utils.js";

export const productPreSaveMiddleware = function (schema) {
    schema.pre("save", async function (next) {
        try {
            await applyDiscountOnProduct(this);
            next();
        } catch (error) {
            next(error);
        }
    });
};
