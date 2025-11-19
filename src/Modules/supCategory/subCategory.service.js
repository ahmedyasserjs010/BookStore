import Category from "../../DB/models/Category.model.js";
import SubCategory from "../../DB/models/SubCategory.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findById, findByIdAndDelete } from "../../DB/DB.Service.js";

/* ============================================================
   CREATE SUBCATEGORY
============================================================ */
export const createSubCategory = async (req, res, next) => {
    const { name, categoryName } = req.body;

    // 1) Find category
    const category = await Category.findOne({
        name: categoryName.trim().toLowerCase()
    });

    if (!category)
        return next(new Error("Category not found", { cause: 404 }));

    // 2) name must be unique globally
    const exists = await SubCategory.findOne({
        name: name.trim().toLowerCase()
    });

    if (exists)
        return next(new Error("Sub-category already exists", { cause: 409 }));

    // 3) Create
    const subCategory = await SubCategory.create({
        name: name.trim().toLowerCase(),
        category: category._id
    });

    const populated = await SubCategory.findById(subCategory._id).populate("category", "name");

    return successResponse({
        res,
        statusCode: 201,
        message: "Sub-category created successfully",
        data: populated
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


/* ============================================================
   UPDATE SUBCATEGORY
============================================================ */
// export const updateSubCategory = async (req, res, next) => {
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
   DELETE SUBCATEGORY
============================================================ */
export const deleteSubCategory = async (req, res, next) => {
    const { id } = req.params;

    const sub = await findById({ model: SubCategory, id });
    if (!sub) return next(new Error("Sub-category not found", { cause: 404 }));

    await findByIdAndDelete({ model: SubCategory, id });

    return successResponse({
        res,
        statusCode: 200,
        message: "Sub-category deleted successfully"
    });
};
