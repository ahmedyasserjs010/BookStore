import TermsOfUse from "../../DB/models/TermsOfUse.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";

export const createTermsOfUse = async (req, res, next) => {
    const { termsText } = req.body;

    const exists = await TermsOfUse.findOne();

    if (exists) {
        return next(new Error("Terms of Use text already exists. Use PUT to update it.", { cause: 409 }));
    }

    const terms = await TermsOfUse.create({
        termsText: termsText.trim()
    });

    return successResponse({
        res,
        statusCode: 201,
        message: "Terms of Use created successfully",
        data: terms
    });
};

export const updateTermsOfUse = async (req, res, next) => {
    const { termsText } = req.body;

    let terms = await TermsOfUse.findOne();

    if (!terms) {
        return next(new Error("Terms of Use not found. Please use the POST endpoint to create it first.", { cause: 404 }));
    }

    terms.termsText = termsText.trim();
    await terms.save();

    return successResponse({
        res,
        statusCode: 200,
        message: "Terms of Use updated successfully",
        data: terms
    });
};

export const getTermsOfUse = async (req, res, next) => {
    const terms = await TermsOfUse.findOne().lean();

    if (!terms) {
        return successResponse({
            res,
            statusCode: 200,
            message: "No Terms of Use found",
            data: null
        });
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "Terms of Use fetched successfully",
        data: terms
    });
};
