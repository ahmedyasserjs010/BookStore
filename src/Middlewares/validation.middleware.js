// src/Middlewares/validation.middleware.js

import joi from "joi";
import mongoose from "mongoose";
import { roleEnum } from "../DB/models/User.model.js";

const rolePattern = Object.values(roleEnum).join("|");


// ============================================================
// 🌟 GENERAL FIELDS (Reusable)
// ============================================================

export const generalFields = {
    name: joi.string().min(3).max(20),

    email: joi.string().email({
        minDomainSegments: 2,
        maxDomainSegments: 5,
        tlds: { allow: ["com", "net", "org", "edu", "gov", "io"] }
    }),

    password: joi.string().pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{6,}$/
    ),

    confirmPassword: joi.valid(joi.ref("password")),

    phone: joi.string().pattern(/^(?:\+?20|0{0,2}20|0)?1[0125][0-9]{8}$/),

    role: joi.string().valid(roleEnum.user, roleEnum.admin, roleEnum.superAdmin),

    otp: joi.string().length(6).pattern(/^\d{6}$/),

    // Category or SubCategory string name
    categoryName: joi
        .string()
        .trim()
        .min(2)
        .max(50)
        .pattern(/^[\p{L}\p{N} ]+$/u)
        .messages({
            "string.pattern.base": "Name can contain letters, numbers and spaces only."
        }),

    // ObjectId validation
    id: joi.string().custom((value, helpers) => {
        if (!mongoose.Types.ObjectId.isValid(value)) {
            return helpers.message("Invalid ObjectId format");
        }
        return value;
    }),

    // JWT token
    token: joi
        .string()
        .pattern(
            new RegExp(
                `^(${rolePattern})\\s+[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+$`
            )
        ),

    // Multer file object
    file: joi
        .object({
            fieldname: joi.string(),
            originalname: joi.string(),
            encoding: joi.string(),
            mimetype: joi
                .string()
                .valid("image/jpeg", "image/png", "image/jpg", "image/webp", "image/gif"),

            filename: joi.string(),
            path: joi.string().uri(),
            size: joi.number(),

            // cloudinary fields (optional)
            public_id: joi.string(),
            secure_url: joi.string().uri(),
        })
        .unknown(true), // allow unexpected multer/cloudinary fields
};


// ============================================================
// 🌟 VALIDATION MIDDLEWARE
// ============================================================

export const validation = (schema) => {
    return (req, res, next) => {
        const validationErrors = [];

        // Debug (optional)
        console.log("📥 Validation Incoming Body:", req.body);
        console.log("📥 Validation Incoming Files:", req.files);

        // Validate param / body / query / files
        for (let key of Object.keys(schema)) {
            const valueToCheck = req[key];

            const result = schema[key].validate(valueToCheck, {
                abortEarly: false,
            });

            if (result.error) {
                validationErrors.push({
                    key,
                    details: result.error.details,
                });
            }
        }

        // Return errors
        if (validationErrors.length) {
            return res.status(400).json({
                error: "Validation Error",
                details: validationErrors,
            });
        }

        return next();
    };
};
