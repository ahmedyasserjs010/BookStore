import ShippingAndReturns from "../../DB/models/ShippingAndReturns.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";

export const createShippingAndReturns = async (req, res, next) => {
    const { shippingText } = req.body;

    const exists = await ShippingAndReturns.findOne();

    if (exists) {
        return next(new Error("Shipping and Returns text already exists. Use PUT to update it.", { cause: 409 }));
    }

    const shipping = await ShippingAndReturns.create({
        shippingText: shippingText.trim()
    });

    return successResponse({
        res,
        statusCode: 201,
        message: "Shipping and Returns created successfully",
        data: shipping
    });
};

export const updateShippingAndReturns = async (req, res, next) => {
    const { shippingText } = req.body;

    let shipping = await ShippingAndReturns.findOne();

    if (!shipping) {
        return next(new Error("Shipping and Returns not found. Please use the POST endpoint to create it first.", { cause: 404 }));
    }

    shipping.shippingText = shippingText.trim();
    await shipping.save();

    return successResponse({
        res,
        statusCode: 200,
        message: "Shipping and Returns updated successfully",
        data: shipping
    });
};

export const getShippingAndReturns = async (req, res, next) => {
    const shipping = await ShippingAndReturns.findOne().lean();

    if (!shipping) {
        return successResponse({
            res,
            statusCode: 200,
            message: "No Shipping and Returns found",
            data: null
        });
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "Shipping and Returns fetched successfully",
        data: shipping
    });
};
