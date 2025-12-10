//ANCHOR - Discount Services
import moment from "moment-timezone"; // ✅ مكتبة التوقيت
import { successResponse } from "../../Utils/successResponse.utils.js";
import discountScheduler from "../../Utils/Discount/discountScheduler.utils.js";

import CategoryModel from "../../DB/models/Category.model.js";
import SubCategoryModel from "../../DB/models/SubCategory.model.js";
import ProductsModel from "../../DB/models/Products.model.js";
import DiscountsModel from "../../DB/models/Discounts.model.js";

// ✅ تحديد المنطقة الزمنية الخاصة بك
const SYSTEM_TIMEZONE = "Africa/Cairo";

// ✅ دالة التحويل الجديدة والدقيقة
function parseFrontendDateTime(dateTimeStr) {
    if (!dateTimeStr || typeof dateTimeStr !== "string") return null;

    // 1. إخبار moment أن هذا النص هو بتوقيت القاهرة
    const date = moment.tz(dateTimeStr, "MM/DD/YYYY HH:mm", SYSTEM_TIMEZONE);

    // 2. التحقق من صحة التاريخ
    if (!date.isValid()) return null;

    // 3. إرجاع كائن Date (سيتم تحويله تلقائياً لـ UTC للتخزين في قاعدة البيانات بشكل صحيح)
    return date.toDate();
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

        // سيتم هنا التحويل بناءً على توقيت مصر
        const start = parseFrontendDateTime(startDate);
        const end = parseFrontendDateTime(endDate);

        // لم نعد بحاجة لفحص isNaN المعقد لأن moment قامت بذلك، لكن زيادة تأكيد
        if (!start || !end) {
            return next(
                new Error("Invalid date format, expected MM/DD/YYYY HH:MM", { cause: 400 })
            );
        }

        if (end <= start) {
            return next(new Error("endDate must be after startDate", { cause: 400 }));
        }

        // ... (باقي منطق البحث عن الفئات والمنتجات كما هو في كودك الأصلي) ...
        let categoryId = null;
        let subCategoryId = null;
        let productId = null;

        if (discountType === "category") {
            const category = await CategoryModel.findOne({ name: categoryName.trim().toLowerCase() }).lean().select("_id");
            if (!category) return next(new Error("Category not found", { cause: 404 }));
            categoryId = category._id;
        }
        if (discountType === "subCategory") {
            const subCat = await SubCategoryModel.findOne({ name: subCategoryName.trim().toLowerCase() }).lean().select("_id");
            if (!subCat) return next(new Error("SubCategory not found", { cause: 404 }));
            subCategoryId = subCat._id;
        }
        if (discountType === "specificProduct") {
            const product = await ProductsModel.findOne({ name: productName.trim().toLowerCase() }).lean().select("_id");
            if (!product) return next(new Error("Product not found", { cause: 404 }));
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

        // ✅ مقارنة "الآن" يجب أن تكون أيضاً دقيقة
        const now = new Date(); // السيرفر يتعامل بـ UTC وهذا صحيح لأن التواريخ خزنت بـ UTC المكافئ لتوقيت مصر

        if (start <= now && end >= now) {
            console.log("🔄 Triggering immediate recalculation for new active discount...");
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

        await DiscountsModel.findByIdAndDelete(id);

        const now = new Date();
        // هنا المقارنة صحيحة لأن both are JS Date Objects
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
            .populate("product", "name price")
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
                productPrice: d.product?.price || 0,
                discountValue: d.discountValue,
                discountValueType: d.discountValueType,

                // ✅ عند العرض، يفضل إرجاع التاريخ كما هو ISO والفرونت إند يحوله لتوقيت المستخدم
                // أو يمكنك تحويله هنا لتوقيت مصر إذا أردت إجبار العرض بتوقيت مصر
                startDate: moment(d.startDate).tz(SYSTEM_TIMEZONE).format("MM/DD/YYYY HH:mm"),
                endDate: moment(d.endDate).tz(SYSTEM_TIMEZONE).format("MM/DD/YYYY HH:mm"),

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