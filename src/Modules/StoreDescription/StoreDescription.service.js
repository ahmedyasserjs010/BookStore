// src/Modules/StoreDescription/StoreDescription.service.js

import StoreDescription from "../../DB/models/StoreDescription.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";

// --------------------
// CREATE Description (إنشاء الوصف لأول مرة)
// --------------------
export const createStoreDescription = async (req, res, next) => {
    const { descriptionText } = req.body;
    
    // التحقق من عدم وجود وصف سابق
    const exists = await StoreDescription.findOne();

    if (exists) {
        return next(new Error("Store description already exists. Use PUT to update it.", { cause: 409 }));
    }
    
    const description = await StoreDescription.create({
        descriptionText: descriptionText.trim()
    });

    return successResponse({
        res,
        statusCode: 201,
        message: "Store description created successfully",
        data: description
    });
};

// --------------------
// UPDATE Description (تحديث الوصف الموجود)
// --------------------
export const updateStoreDescription = async (req, res, next) => {
    const { descriptionText } = req.body;
    
    // البحث عن الوصف الموجود (أول وصف يجده)
    let description = await StoreDescription.findOne();

    if (!description) {
        // إذا لم يكن هناك وصف موجود، نطلب من المستخدم الإنشاء أولاً
        return next(new Error("Store description not found. Please use the POST endpoint to create it first.", { cause: 404 }));
    }
    
    // تحديث الوصف وحفظه
    description.descriptionText = descriptionText.trim();
    await description.save();
    
    return successResponse({
        res,
        statusCode: 200,
        message: "Store description updated successfully",
        data: description
    });
};

// --------------------
// GET Description (عرض الوصف)
// --------------------
export const getStoreDescription = async (req, res, next) => {
    const description = await StoreDescription.findOne().lean();
    
    // إذا لم يتم العثور على وصف، نرجع null مع نجاح العملية (200)
    if (!description) {
        return successResponse({
            res,
            statusCode: 200,
            message: "No store description found",
            data: null
        });
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "Store description fetched successfully",
        data: description
    });
};