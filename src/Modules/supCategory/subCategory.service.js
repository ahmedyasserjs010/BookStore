    import Category from "../../DB/models/Category.model.js";
import SubCategory from "../../DB/models/SubCategory.model.js";
import Product from "../../DB/models/Products.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findById, findByIdAndDelete } from "../../DB/DB.Service.js";


/* ============================================================
   CREATE MULTIPLE SUB-CATEGORIES (1 to 5)
============================================================ */
export const createSubCategory = async (req, res, next) => {
    // نأخذ مصفوفة الأسماء بدلاً من اسم واحد
    const { categoryName, names } = req.body;

    // 1) Find Category (القسم الرئيسي)
    const category = await Category.findOne({
        name: categoryName.trim().toLowerCase()
    });

    if (!category)
        return next(new Error("Category not found", { cause: 404 }));

    // 2) Prepare Names & Check Duplicates inside the array itself
    // (عشان لو اليوزر بعت ["test", "test"] نخليهم واحدة بس)
    const uniqueInputNames = [...new Set(names.map(n => n.trim().toLowerCase()))];

    // 3) Check Global Uniqueness in DB
    // بنشوف هل أي اسم من الأسماء دي موجود قبل كده في الداتابيز ولا لأ
    const existingSubCategories = await SubCategory.find({
        name: { $in: uniqueInputNames }
    });

    // لو لقينا أي واحد موجود، نرجع إيرور ونقوله مين اللي موجودين
    if (existingSubCategories.length > 0) {
        const existingNames = existingSubCategories.map(sub => sub.name).join(', ');
        return next(new Error(`Some sub-categories already exist: [ ${existingNames} ]`, { cause: 409 }));
    }

    // 4) Prepare Objects for Insertion
    const subCategoriesList = uniqueInputNames.map(name => ({
        name,
        category: category._id
    }));

    // 5) Bulk Create using insertMany
    const createdSubCategories = await SubCategory.insertMany(subCategoriesList);

    return successResponse({
        res,
        statusCode: 201,
        message: `${createdSubCategories.length} Sub-categories created successfully`,
        data: createdSubCategories
    });
};

/* ============================================================
   GET SUBCATEGORIES FOR ONE CATEGORY
============================================================ */
export const getSubCategoriesByCategory = async (req, res, next) => {
    const { categoryId } = req.params;

    const subCategories = await SubCategory.find({ category: categoryId })
        .lean()
        .populate("category", "name");

    return successResponse({
        res,
        statusCode: 200,
        message: "Sub-categories fetched successfully",
        data: subCategories
    });
};


//     const { id } = req.params;
//     const { name, categoryName } = req.body;

//     // 1) find subCategory
//     const sub = await findById({ model: SubCategory, id });
//     if (!sub) return next(new Error("Sub-category not found", { cause: 404 }));

//     // 2) update name (unique globally)
//     if (name) {
//         const exists = await SubCategory.findOne({
//             name: name.trim().toLowerCase(),
//             _id: { $ne: id }
//         });

//         if (exists)
//             return next(new Error("Sub-category name already exists", { cause: 409 }));

//         sub.name = name.trim().toLowerCase();
//     }

//     // 3) update category (optional)
//     if (categoryName) {
//         const category = await Category.findOne({
//             name: categoryName.trim().toLowerCase()
//         });

//         if (!category)
//             return next(new Error("Category not found", { cause: 404 }));

//         sub.category = category._id;
//     }

//     await sub.save();

//     const populated = await SubCategory.findById(sub._id).populate("category", "name");

//     return successResponse({
//         res,
//         statusCode: 200,
//         message: "Sub-category updated successfully",
//         data: populated
//     });
// };
export const updateSubCategory = async (req, res, next) => {
    const { id } = req.params;
    const { name, categoryName } = req.body;

    // 1) find subCategory
    const sub = await findById({ model: SubCategory, id });
    if (!sub) return next(new Error("Sub-category not found", { cause: 404 }));

    // 2) لو مفيش حاجة اتبعتت
    if (!name && !categoryName) {
        return next(new Error("At least one field is required to update", { cause: 400 }));
    }

    // 3) update name (unique globally)
    if (name) {
        const exists = await SubCategory.findOne({
            name: name.trim().toLowerCase(),
            _id: { $ne: id }
        });

        if (exists)
            return next(new Error("Sub-category name already exists", { cause: 409 }));

        sub.name = name.trim().toLowerCase();
    }

    // 4) update category (optional)
    if (categoryName) {
        const category = await Category.findOne({
            name: categoryName.trim().toLowerCase()
        });

        if (!category)
            return next(new Error("Category not found", { cause: 404 }));

        sub.category = category._id;
    }

    await sub.save();

    // 5) نرجع الـ data بعد الـ populate
    const populated = await SubCategory.findById(sub._id).populate("category", "name");

    return successResponse({
        res,
        statusCode: 200,
        message: "Sub-category updated successfully",
        data: populated
    });
};

/* ============================================================
   DELETE SUBCATEGORY - مع التحقق من المنتجات ✅
============================================================ */
export const deleteSubCategory = async (req, res, next) => {
    const { id } = req.params;

    // 1) التحقق من وجود الـ SubCategory
    const sub = await findById({ model: SubCategory, id });
    if (!sub) {
        return next(new Error("Sub-category not found", { cause: 404 }));
    }

    // 2) ✅ التحقق من وجود منتجات مرتبطة بهذه الفئة الفرعية
    const productsCount = await Product.countDocuments({ subCategory: id });

    if (productsCount > 0) {
        return next(
            new Error(
                `
                لا يمكن حذف هذه الفئة الفرعية لأنها تحتوي على منتج. قم بحذف أو نقل المنتجات أولاً.`,
                { cause: 400 }
            )
        );
    }

    // 3) الحذف إذا لم توجد منتجات
    await findByIdAndDelete({ model: SubCategory, id });

    return successResponse({
        res,
        statusCode: 200,
        message: "Sub-category deleted successfully"
    });
};