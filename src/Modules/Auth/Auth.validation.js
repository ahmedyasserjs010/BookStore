//ANCHOR - auth.validation.js
import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";
import { logoutEnum } from "../../Utils/Secure/token.utils.js";



export const signUpValidation = {
    body: joi.object({
        name: generalFields.name.required(),
        email: generalFields.email.required(),
        password: generalFields.password.required(),
        confirmPassword: generalFields.confirmPassword.required(),
        phone: generalFields.phone,
        role: generalFields.role
    }).required(),
}

export const loginValidation = {
    body: joi.object({
        email: generalFields.email.required(),
        password: generalFields.password.required(),
        // phone: generalFields.phone.required()
    }).required()
}

export const confirmEmailValidation = {
    body: joi.object({
        email: generalFields.email.required(),
        otp: generalFields.otp.required()
    }).required()
}

export const forgotPasswordValidation = {
    body: joi.object({
        email: generalFields.email.required()
    }).required()
};

export const resetPasswordValidation = {
    body: joi.object({
        email: generalFields.email.required(),
        otp: generalFields.otp.required(),
        newPassword: generalFields.password.required(),
        newConfirmPassword: joi.string().valid(joi.ref('newPassword')).required()
            .messages({ "any.only": "Confirm password must match new password" })
    }).required()
}

export const logoutValidation ={
    body: joi.object({
        flag: joi.string().valid(...Object.values(logoutEnum)).default(logoutEnum.stayLoggedIn),
    }).required()
}

export const changePasswordValidation = {
    body: joi.object({
        oldPassword: generalFields.password.required(),
        newPassword: generalFields.password.required(),
        newConfirmPassword: joi.string().valid(joi.ref('newPassword')).required()
            .messages({ "any.only": "Confirm password must match new password" })
    }).required()
};


// export const socialLoginValidation = {
//     body: joi.object({
//         idToken: joi.string().required(),
//     }).required()
// }

// export const forgotPasswordValidation ={
//     body: joi.object({
//         email: generalFields.email.required(),
//     }).required()
// }

// export const resetPasswordValidation ={
//     body: joi.object({
//         email: generalFields.email.required(),
//         otp: generalFields.otp.required(),
//         password: generalFields.password.required(),
//         confirmPassword: generalFields.confirmPassword.required()
//     }).required()
// }

// export const logoutValidation ={
//     body: joi.object({
//         flag: joi.string().valid(...Object.values(logoutEnum)).default(logoutEnum.stayLoggedIn),
//     }).required()
// }