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
                // تم حذف MixedMode ليتوافق مع التغييرات في الموديل
                discountModeEnum.HighestDiscountWins,
                discountModeEnum.ClosestDiscountWins
            )
            .required()
            .messages({
                "any.required": "priorityMode is required",
                "any.only": "Invalid priorityMode value"
            })
    }).required()
};