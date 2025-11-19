import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";

export const createCategoryValidation = {
    body: joi.object({
        name: generalFields.categoryName.required()
    }).required()
};
