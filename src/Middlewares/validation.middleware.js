//ANCHOR - validation.middleware.js
import joi from "joi";
// import { genderEnum, roleEnum } from "../DB/Models/User.model.js";
import mongoose from "mongoose";
import { roleEnum } from "../DB/models/User.model.js";

const rolePattern = Object.values(roleEnum).join("|");

export const generalFields = {
    name: joi.string().min(3).max(20).messages({
        'any.required': 'First name is required',
        'string.min': 'First name must be at least {#limit} characters long',
        'string.max': 'First name must be at most {#limit} characters long'
    }),
    email: joi.string().email({
        minDomainSegments: 2,
        maxDomainSegments: 5,
        tlds: { allow: ['com', 'net', 'org', 'edu', 'gov', 'io'] }
    }),
    password: joi.string().pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{6,}$/
    ).messages({
        'string.pattern.base': 'Password must have at least one uppercase, one lowercase, one number, one special character, and be at least 6 characters long.'
    }),
    confirmPassword: joi.valid(joi.ref('password')).messages({
        'any.only': 'Confirm password must match password'
    }),
    phone: joi.string().pattern(/^(?:\+?20|0{0,2}20|0)?1[0125][0-9]{8}$/),
    role: joi.string().valid(roleEnum.user, roleEnum.admin,roleEnum.superAdmin).default(roleEnum.user),
    otp: joi.string().length(6).pattern(/^\d{6}/),
    id: joi.string().custom((value, helpers) => {
        if (value && !mongoose.Types.ObjectId.isValid(value)) {
            return helpers.message('Invalid ObjectId format');
        } return value;
    }),
    token: joi.string()
        .pattern(new RegExp(`^(${rolePattern})\\s+[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+$`))
        .message("Invalid token format"),
    file: {
        fieldname: joi.string(),
        originalname: joi.string(),
        encoding: joi.string(),
        mimetype: joi.string(),
        size: joi.number().positive(),
        path: joi.string(),
        filename: joi.string(),
        finalPath: joi.string(),
        destination: joi.string(),
    },
}

export const validation = (schema) => {
    return (req, res, next) => {
        //param , query, body, headers
        const validationErrors = [];

        for (let key of Object.keys(schema)) {
            const validationResults = schema[key].validate(req[key], { abortEarly: false });

            if (validationResults.error) validationErrors.push({ key, details: validationResults.error.details });
        }

        if (validationErrors.length) {
            return res.status(400).json({
                error: 'Validation Error',
                details: validationErrors
            });
        }

        return next();

    }
}