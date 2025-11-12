import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";
import { logoutEnum } from "../../Utils/Secure/token.utils.js";


export const tokenValidation = {
    headers: joi.object({
        authorization: generalFields.token.required()
    }).unknown(true)
}

export const updateProfileValidation = {
    body: joi.object({
        name: generalFields.name,
        phone: generalFields.phone,
    })
}

export const deleteUserValidation = {
    params: joi.object({
        userId: generalFields.id.required()
    })
}

export const updatePasswordValidation = {
    body: joi.object({
        flag: joi.string().valid(...Object.values(logoutEnum)).default(logoutEnum.stayLoggedIn),
        oldPassword: generalFields.password.required(),
        password: generalFields.password.invalid(joi.ref('oldPassword')).required(),
        confirmpassword: joi.valid(joi.ref('password')).required().messages({
            'any.only': 'Confirm password must match password'
        })
    }),
};

// export const updatePasswordValidation = {
//     body: joi.object({
//         oldPassword: generalFields.password.required(),

//         // newPassword لازم يكون مختلف عن oldPassword
//         newPassword: generalFields.password
//             .invalid(joi.ref('oldPassword'))
//             .messages({ 'any.invalid': 'New password must be different from old password' })
//             .required(),

//         // confirmPassword لازم يتطابق مع newPassword
//         confirmPassword: joi.valid(joi.ref('newPassword'))
//             .messages({ 'any.only': 'Confirm password must match new password' })
//             .required()
//     }).required()
// };

