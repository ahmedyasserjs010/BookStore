//ANCHOR -  Discount Services

import { successResponse } from "../../Utils/successResponse.utils.js";
import discountScheduler from "../../Utils/Discount/discountScheduler.utils.js";

import CategoryModel from "../../DB/models/Category.model.js";
import SubCategoryModel from "../../DB/models/SubCategory.model.js";
import ProductsModel from "../../DB/models/Products.model.js";
import DiscountsModel from "../../DB/models/Discounts.model.js";

function parseFrontendDateTime(dateTimeStr) {
    if (typeof dateTimeStr !== "string") return null;
    const [datePart, timePart] = dateTimeStr.trim().split(" ");
    if (!datePart || !timePart) return null;
    const [month, day, year] = datePart.split("/").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    if ([month, day, year, hour, minute].some((n) => Number.isNaN(n))) return null;
    return new Date(year, month - 1, day, hour, minute, 0);
}

export const createDiscount = async (req, res, next) => {
    try {
        const {
            discountType,
            categoryName,
            subCategoryName,
            productName,
            discountValue,
            discountValueType,
            startDate,
            endDate,
        } = req.body;

        const start = parseFrontendDateTime(startDate);
        const end = parseFrontendDateTime(endDate);

        if (!start || !end || isNaN(start.getTime()) || isNaN(end.getTime())) {
            return next(
                new Error("Invalid date format, expected MM/DD/YYYY HH:MM", { cause: 400 })
            );
        }

        if (end <= start) {
            return next(new Error("endDate must be after startDate", { cause: 400 }));
        }

        let categoryId = null;
        let subCategoryId = null;
        let productId = null;

        if (discountType === "category") {
            const category = await CategoryModel.findOne({
                name: categoryName.trim().toLowerCase(),
            }).lean().select("_id");
            if (!category) {
                return next(new Error("Category not found", { cause: 404 }));
            }
            categoryId = category._id;
        }

        if (discountType === "subCategory") {
            const subCat = await SubCategoryModel.findOne({
                name: subCategoryName.trim().toLowerCase(),
            }).lean().select("_id");
            if (!subCat) {
                return next(new Error("SubCategory not found", { cause: 404 }));
            }
            subCategoryId = subCat._id;
        }

        if (discountType === "specificProduct") {
            const product = await ProductsModel.findOne({
                name: productName.trim().toLowerCase(),
            }).lean().select("_id");
            if (!product) {
                return next(new Error("Product not found", { cause: 404 }));
            }
            productId = product._id;
        }

        const discount = await DiscountsModel.create({
            discountType,
            category: categoryId,
            subCategory: subCategoryId,
            product: productId,
            discountValue,
            discountValueType,
            startDate: start,
            endDate: end,
        });

        // ✅ إذا الخصم بدأ من الآن → أعد حساب المنتجات فوراً
        const now = new Date();
        if (start <= now && end >= now) {
            console.log("🔄 Triggering immediate recalculation for new active discount...");
            // استخدم setImmediate عشان ميبطئش الـ response
            setImmediate(() => {
                discountScheduler.triggerDiscountRecalculation();
            });
        }

        return successResponse({
            res,
            statusCode: 201,
            message: "Discount created successfully",
            data: discount,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteDiscount = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const discount = await DiscountsModel.findById(id).lean();
        if (!discount) {
            return next(new Error("Discount not found", { cause: 404 }));
        }

        await   DiscountsModel.findByIdAndDelete(id);

        // ✅ إذا الخصم كان نشط → أعد حساب المنتجات فوراً
        const now = new Date();
        if (discount.startDate <= now && discount.endDate >= now) {
            console.log("🔄 Triggering recalculation after deleting active discount...");
            setImmediate(() => {
                discountScheduler.triggerDiscountRecalculation();
            });
        }

        return successResponse({
            res,
            statusCode: 200,
            message: "Discount deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const getAllDiscounts = async (req, res, next) => {
    try {
        const now = new Date();

        const discounts = await DiscountsModel.find()
            .populate("category", "name")
            .populate("subCategory", "name")
            .populate("product", "name")
            .sort({ createdAt: -1 })
            .lean();

        const formatted = discounts.map((d) => {
            const isActive = d.startDate <= now && d.endDate >= now;
            const isExpired = d.endDate < now;
            const isUpcoming = d.startDate > now;

            return {
                _id: d._id,
                discountType: d.discountType,
                category: d.category?.name || null,
                subCategory: d.subCategory?.name || null,
                product: d.product?.name || null,

                discountValue: d.discountValue,
                discountValueType: d.discountValueType,

                startDate: d.startDate,
                endDate: d.endDate,

                status: isActive ? "active" : isExpired ? "expired" : "upcoming",
                isActive,
                isExpired,
                isUpcoming,
            };
        });

        return successResponse({
            res,
            statusCode: 200,
            message: "All discounts fetched successfully",
            data: formatted,
        });
    } catch (error) {
        next(error);
    }
};