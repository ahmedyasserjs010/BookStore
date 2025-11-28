import Product from "../../DB/models/Products.model.js";
import Category from "../../DB/models/Category.model.js";
import SubCategory from "../../DB/models/SubCategory.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";

/* ============================================================
    📊 GET COMPREHENSIVE STATISTICS
    - Total Products Count
    - Total Categories Count  
    - Total SubCategories Count
    - Each Category with its SubCategories count
    - Each SubCategory with its Products count
============================================================ */
export const getStatistics = async (req, res, next) => {
    try {
        // 1️⃣ Get Total Counts
        const totalProducts = await Product.countDocuments();
        const totalCategories = await Category.countDocuments();
        const totalSubCategories = await SubCategory.countDocuments();

        // 2️⃣ Get All Categories with their data
        const categories = await Category.find().lean();

        // 3️⃣ Build detailed statistics for each category
        const categoriesWithDetails = await Promise.all(
            categories.map(async (category) => {
                // Get subcategories for this category
                const subCategories = await SubCategory.find({ 
                    category: category._id 
                }).lean();

                // Build subcategories with product counts
                const subCategoriesWithProducts = await Promise.all(
                    subCategories.map(async (subCategory) => {
                        const productsCount = await Product.countDocuments({
                            subCategory: subCategory._id
                        });

                        return {
                            _id: subCategory._id,
                            name: subCategory.name,
                            productsCount,
                            createdAt: subCategory.createdAt
                        };
                    })
                );

                // Get total products in this category
                const categoryProductsCount = await Product.countDocuments({
                    category: category._id
                });

                return {
                    _id: category._id,
                    name: category.name,
                    subCategoriesCount: subCategories.length,
                    productsCount: categoryProductsCount,
                    subCategories: subCategoriesWithProducts,
                    createdAt: category.createdAt
                };
            })
        );

        // 4️⃣ Prepare final response
        const statistics = {
            overview: {
                totalProducts,
                totalCategories,
                totalSubCategories
            },
            categories: categoriesWithDetails
        };

        return successResponse({
            res,
            statusCode: 200,
            message: "Statistics fetched successfully",
            data: statistics
        });

    } catch (error) {
        return next(error);
    }
};

/* ============================================================
    📊 GET SIMPLE OVERVIEW (Faster - without detailed breakdown)
============================================================ */
export const getSimpleStatistics = async (req, res, next) => {
    try {
        const [totalProducts, totalCategories, totalSubCategories] = await Promise.all([
            Product.countDocuments(),
            Category.countDocuments(),
            SubCategory.countDocuments()
        ]);

        const statistics = {
            totalProducts,
            totalCategories,
            totalSubCategories
        };

        return successResponse({
            res,
            statusCode: 200,
            message: "Simple statistics fetched successfully",
            data: statistics
        });

    } catch (error) {
        return next(error);
    }
};
