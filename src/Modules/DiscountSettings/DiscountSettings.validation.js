// src/Modules/DiscountSettings/DiscountSettings.validation.js

import joi from "joi";

import { generalFields } from "../../Middlewares/validation.middleware.js";
import { discountModeEnum } from "../../DB/models/DiscountSettings.model.js";

/* ============================================================
   ✔ UPDATE PRIORITY MODE VALIDATION  
============================================================ */

export const updatePriorityModeValidation = {
    body: joi.object({
        priorityMode: joi
            .string()
            .valid(
                discountModeEnum.HighestDiscountWins,
                discountModeEnum.ClosestDiscountWins,
                discountModeEnum.MixedMode
            )
            .required()
            .messages({
                "any.required": "priorityMode is required",
                "any.only": "Invalid priorityMode value"
            })
    }).required()
};
