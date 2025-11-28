import Product from "../../DB/models/Products.model.js";
import Category from "../../DB/models/Category.model.js";
import SubCategory from "../../DB/models/SubCategory.model.js";
import { cloudinary } from "../../Utils/Cloudinary/cloudinary.utils.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findById, findByIdAndDelete } from "../../DB/DB.Service.js";

/* ============================================================
    ✔ 1) CREATE PRODUCT (Fast + Clean)
============================================================ */
/* ============================================================
    ✔ 1) CREATE PRODUCT
============================================================ */
export const createProduct = async (req, res, next) => {
    const { name, price, mainQuantity, quantityToClient, category, subCategory } = req.body;
    const trimmedName = name.trim();

    // ⛔️ Check 1: Name Duplication (Required)
    const existingProductByName = await Product.findOne({ name: trimmedName });
    if (existingProductByName) {
        return next(
            new Error(
                `هذا المنتج  موجود عندك بالفعل. إذا أردت أن تقوم بأي تعديل اذهب إليه عن طريق نفس هذا الاسم.`,
                { cause: 409 } // Conflict
            )
        );
    }

    // ⛔️ Check 2: Images Availability
    if (!req.files?.length) {
        return next(new Error("Images are required", { cause: 400 }));
    }

    // 1) Find Category
    const categoryDoc = await Category.findOne({
        name: category.trim().toLowerCase()
    }).lean().select("_id");

    if (!categoryDoc)
        return next(new Error("Category not found", { cause: 404 }));

    // 2) Find SubCategory under that Category
    const subCategoryDoc = await SubCategory.findOne({
        name: subCategory.trim().toLowerCase(),
        category: categoryDoc._id
    }).lean().select("_id");

    if (!subCategoryDoc)
        return next(new Error("SubCategory not found or does NOT belong to that category", { cause: 404 }));

    // 3) Prepare Images for DB
    const images = req.files.map(file => ({
        secure_url: file.path,
        public_id: file.filename
    }));

    // 4) Create
    const product = await Product.create({
        name: trimmedName,
        price,
        mainQuantity,
        quantityToClient,
        category: categoryDoc._id,
        subCategory: subCategoryDoc._id,
        images
    });

    return successResponse({
        res,
        statusCode: 201,
        message: "Product created successfully",
        data: product
    });
};

/* ============================================================
    ✔ 2) UPDATE PRODUCT — ✅ FIXED: No more race conditions
============================================================ */
export const updateProduct = async (req, res, next) => {
    const { id } = req.params;

    // ✅ Fetch the document (not lean)
    const product = await Product.findById(id);
    if (!product) return next(new Error("Product not found", { cause: 404 }));

    // ---- A) Update basic fields
    const allowedFields = ["name", "price", "mainQuantity", "quantityToClient"];
    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            product[field] = req.body[field];
        }
    });

    // ---- B) Category Update
    if (req.body.category) {
        const categoryDoc = await Category.findOne({
            name: req.body.category.trim().toLowerCase()
        }).lean().select("_id");

        if (!categoryDoc)
            return next(new Error("Category not found", { cause: 404 }));

        product.category = categoryDoc._id;
    }

    // ---- C) SubCategory Update
    if (req.body.subCategory) {
        const categoryId = product.category; // ✅ Use current category

        const subCategoryDoc = await SubCategory.findOne({
            name: req.body.subCategory.trim().toLowerCase(),
            category: categoryId
        }).lean().select("_id");

        if (!subCategoryDoc)
            return next(new Error("SubCategory not found or does NOT belong to this category", { cause: 404 }));

        product.subCategory = subCategoryDoc._id;
    }

    // ---- D) Update Images
    if (req.files?.length > 0) {
        // Delete old images in parallel
        await Promise.all(
            product.images.map(img =>
                cloudinary.uploader.destroy(img.public_id).catch(() => {})
            )
        );

        product.images = req.files.map(file => ({
            secure_url: file.path,
            public_id: file.filename
        }));
    }

    // ✅ Save once - automatically triggers pre('save') middleware
    await product.save();

    return successResponse({
        res,
        statusCode: 200,
        message: "Product updated successfully",
        data: product
    });
};

/* ============================================================
    ✔ 3) DELETE PRODUCT
============================================================ */
export const deleteProduct = async (req, res, next) => {
    const { id } = req.params;

    const product = await findById({ model: Product, id });
    if (!product) return next(new Error("Product not found", { cause: 404 }));

    // Delete cloudinary images
    await Promise.all(
        product.images.map(img =>
            cloudinary.uploader.destroy(img.public_id).catch(() => {})
        )
    );

    await findByIdAndDelete({ model: Product, id });

    return successResponse({
        res,
        statusCode: 200,
        message: "Product deleted successfully",
    });
};

/* ============================================================
    ✔ 4) GET PRODUCTS FOR CLIENTS
============================================================ */
export const getProductsForClients = async (req, res, next) => {
    const products = await Product.find()
        .lean()
        .populate("category", "name")
        .populate("subCategory", "name")
        .select([
            "name",
            "price",
            "priceAfterDiscount",
            "discountAmountProduct",
            "images",
            "quantityToClient",
            "category",
            "subCategory",
            "createdAt",
        ]);

    return successResponse({
        res,
        statusCode: 200,
        message: "Products fetched successfully",
        data: products,
    });
};

/* ============================================================
   ✔ 5) GET PRODUCTS FOR ADMINS
============================================================ */
export const getProductsForAdmins = async (req, res, next) => {
    const products = await Product.find()
        .lean()
        .populate("category", "name")
        .populate("subCategory", "name");

    return successResponse({
        res,
        statusCode: 200,
        message: "Products fetched successfully (admins)",
        data: products,
    });
};

/* ============================================================
    ✔ 6) GET PRODUCT BY ID — CLIENT VERSION
============================================================ */
export const getProductByIdForClients = async (req, res, next) => {
    const { id } = req.params;

    const product = await Product.findById(id)
        .lean()
        .populate("category", "name")
        .populate("subCategory", "name")
        .select([
            "name",
            "price",
            "priceAfterDiscount",
            "discountAmountProduct",
            "images",
            "quantityToClient",
            "category",
            "subCategory",
            "createdAt",
        ]);

    if (!product)
        return next(new Error("Product not found", { cause: 404 }));

    return successResponse({
        res,
        statusCode: 200,
        message: "Product fetched successfully",
        data: product,
    });
};

/* ============================================================
    ✔ 7) GET PRODUCT BY ID — ADMIN VERSION
============================================================ */
export const getProductByIdForAdmins = async (req, res, next) => {
    const { id } = req.params;

    const product = await Product.findById(id)
        .lean()
        .populate("category", "name")
        .populate("subCategory", "name");

    if (!product)
        return next(new Error("Product not found", { cause: 404 }));

    return successResponse({
        res,
        statusCode: 200,
        message: "Product fetched successfully",
        data: product,
    });
};