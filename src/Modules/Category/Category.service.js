// Category.service.js
import Category from "../../DB/models/Category.model.js";
import { cloudinary } from "../../Utils/Cloudinary/cloudinary.utils.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findById, findByIdAndDelete } from "../../DB/DB.Service.js";
import SubCategoryModel from "../../DB/models/SubCategory.model.js";

// --------------------
// CREATE CATEGORY
// --------------------
export const createCategory = async (req, res, next) => {
    const { name } = req.body;

    const exists = await Category.findOne({ name: name.trim().toLowerCase() });
    if (exists) return next(new Error("Category already exists", { cause: 409 }));

    // Prepare category data
    const categoryData = {
        name: name.trim().toLowerCase()
    };

    // If image is uploaded, add it to category data
    if (req.file) {
        categoryData.image = {
            secure_url: req.file.path,
            public_id: req.file.filename
        };
    }

    const category = await Category.create(categoryData);

    return successResponse({
        res,
        statusCode: 201,
        message: "Category created successfully",
        data: category
    });
};

// --------------------
// GET ALL only CATEGORIES with SubCategories that populate
// --------------------
export const getCategoriesWithSubCategories = async (req, res, next) => {
    const categories = await Category.find().lean();

    // نجيب الـ subcategories يدوي
    for (let category of categories) {
        const subs = await SubCategoryModel.find({
            category: category._id
        }).select("name createdAt").lean();

        category.subCategories = subs;
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "Categories with sub-categories fetched successfully",
        data: categories
    });
};

// --------------------
// GET ALL only CATEGORIES 
// --------------------
export const getAllCategories = async (req, res) => {
    const categories = await Category.find().lean();

    return successResponse({
        res,
        statusCode: 200,
        message: "Categories fetched successfully",
        data: categories
    });
};

// --------------------
// GET CATEGORY BY ID
// --------------------
export const getCategoryById = async (req, res, next) => {
    const { id } = req.params;

    const category = await findById({ model: Category, id });
    if (!category) return next(new Error("Category not found", { cause: 404 }));

    return successResponse({
        res,
        statusCode: 200,
        message: "Category fetched successfully",
        data: category
    });
};

// --------------------
// UPDATE CATEGORY
// --------------------
export const updateCategory = async (req, res, next) => {
    const { id } = req.params;
    const { name } = req.body;

    const category = await findById({ model: Category, id });
    if (!category) return next(new Error("Category not found", { cause: 404 }));

    const exists = await Category.findOne({
        name: name.trim().toLowerCase(),
        _id: { $ne: id }
    });

    if (exists) return next(new Error("Category name already exists", { cause: 409 }));

    category.name = name.trim().toLowerCase();

    // Handle image update
    if (req.file) {
        // Delete old image if exists
        if (category.image?.public_id) {
            await cloudinary.uploader.destroy(category.image.public_id).catch(() => { });
        }

        // Set new image
        category.image = {
            secure_url: req.file.path,
            public_id: req.file.filename
        };
    }

    await category.save();

    return successResponse({
        res,
        statusCode: 200,
        message: "Category updated successfully",
        data: category
    });
};

// --------------------
// DELETE CATEGORY
// --------------------
// --------------------
// DELETE CATEGORY (with SubCategory check)
// --------------------
export const deleteCategory = async (req, res, next) => {
    const { id } = req.params;

    const category = await findById({ model: Category, id });
    if (!category) return next(new Error("Category not found", { cause: 404 }));

    // Check if category has any subcategories
    const hasSub = await SubCategoryModel.findOne({ category: id });
    if (hasSub) {
        return next(
            new Error("Cannot delete category because it has sub-categories", {
                cause: 400
            })
        );
    }

    // Delete image from Cloudinary if exists
    if (category.image?.public_id) {
        await cloudinary.uploader.destroy(category.image.public_id).catch(() => { });
    }

    await findByIdAndDelete({ model: Category, id });

    return successResponse({
        res,
        statusCode: 200,
        message: "Category deleted successfully"
    });
};
