// src/Modules/DiscountSettings/DiscountSettings.service.js

import DiscountSettings from "../../DB/models/DiscountSettings.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { discountModeEnum } from "../../DB/models/DiscountSettings.model.js";

/* ============================================================
   ✔ 1) GET CURRENT PRIORITY MODE  
============================================================ */
export const getPriorityMode = async (req, res, next) => {
    try {
        const settings = await DiscountSettings.getSettings();

        return successResponse({
            res,
            statusCode: 200,
            message: "Priority mode fetched successfully",
            data: { priorityMode: settings.priorityMode }
        });

    } catch (error) {
        return next(error);
    }
};


/* ============================================================
   ✔ 2) UPDATE PRIORITY MODE  
============================================================ */
export const updatePriorityMode = async (req, res, next) => {
    try {
        const { priorityMode } = req.body;

        // Validate value manually (extra safety)
        if (!Object.values(discountModeEnum).includes(priorityMode)) {
            return next(new Error("Invalid priorityMode value", { cause: 400 }));
        }

        const settings = await DiscountSettings.getSettings();
        settings.priorityMode = priorityMode;
        await settings.save();

        return successResponse({
            res,
            statusCode: 200,
            message: "Priority mode updated successfully",
            data: { priorityMode: settings.priorityMode }
        });

    } catch (error) {
        return next(error);
    }
};
