import PrivacyPolicy from "../../DB/models/PrivacyPolicy.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";

export const createPrivacyPolicy = async (req, res, next) => {
    const { policyText } = req.body;

    const exists = await PrivacyPolicy.findOne();

    if (exists) {
        return next(new Error("Privacy Policy text already exists. Use PUT to update it.", { cause: 409 }));
    }

    const policy = await PrivacyPolicy.create({
        policyText: policyText.trim()
    });

    return successResponse({
        res,
        statusCode: 201,
        message: "Privacy Policy created successfully",
        data: policy
    });
};

export const updatePrivacyPolicy = async (req, res, next) => {
    const { policyText } = req.body;

    let policy = await PrivacyPolicy.findOne();

    if (!policy) {
        return next(new Error("Privacy Policy not found. Please use the POST endpoint to create it first.", { cause: 404 }));
    }

    policy.policyText = policyText.trim();
    await policy.save();

    return successResponse({
        res,
        statusCode: 200,
        message: "Privacy Policy updated successfully",
        data: policy
    });
};

export const getPrivacyPolicy = async (req, res, next) => {
    const policy = await PrivacyPolicy.findOne().lean();

    if (!policy) {
        return successResponse({
            res,
            statusCode: 200,
            message: "No Privacy Policy found",
            data: null
        });
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "Privacy Policy fetched successfully",
        data: policy
    });
};
