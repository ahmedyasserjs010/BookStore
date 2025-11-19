// import joi from "joi";
// import { generalFields } from "../../Middlewares/validation.middleware.js";

// export const createProductValidation = {
//     body: joi.object({
//         name: joi.string().min(2).max(100).required(),
//         price: joi.number().positive().required(),
//         mainQuantity: joi.number().integer().min(1).required(),
//         quantityToClient: joi.number().integer().min(1).default(1),
//         category: generalFields.categoryName.required(),
//         subCategory: generalFields.categoryName.required(),
//     }).required(),

//     files: joi.array().items(generalFields.file).min(1).required(),
// };

// export const updateProductValidation = {
//     body: joi.object({
//         name: joi.string().min(2).max(100),
//         price: joi.number().positive(),
//         mainQuantity: joi.number().integer().min(1),
//         quantityToClient: joi.number().integer().min(1),

//         category: generalFields.categoryName,
//         subCategory: generalFields.categoryName,
//     }).required(),

//     files: joi.array().items(generalFields.file).optional(),
// };

// export const deleteProductValidation = {
//     params: joi.object({
//         id: generalFields.id.required()
//     }).required()
// };
// ============================================================
// Final Version
// ============================================================
// src/Modules/Products/Products.validation.js

import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";

/* ============================================================
   ✔ CREATE PRODUCT VALIDATION
============================================================ */
export const createProductValidation = {
    body: joi.object({
        name: joi.string().min(2).max(100).required(),
        price: joi.number().positive().required(),
        mainQuantity: joi.number().integer().min(1).required(),
        quantityToClient: joi.number().integer().min(1).default(1),

        // category & subCategory by NAME (string)
        category: generalFields.categoryName.required(),
        subCategory: generalFields.categoryName.required(),
    }).required(),

    // multiple images
    files: joi.array().items(generalFields.file).min(1).required(),
};


/* ============================================================
   ✔ UPDATE PRODUCT VALIDATION
============================================================ */
export const updateProductValidation = {
    body: joi.object({
        name: joi.string().min(2).max(100),
        price: joi.number().positive(),
        mainQuantity: joi.number().integer().min(1),
        quantityToClient: joi.number().integer().min(1),

        category: generalFields.categoryName,
        subCategory: generalFields.categoryName,
    }).required(),

    files: joi.array().items(generalFields.file).optional(),
};


/* ============================================================
   ✔ DELETE PRODUCT VALIDATION
============================================================ */
export const deleteProductValidation = {
    params: joi.object({
        id: generalFields.id.required()
    }).required()
};
