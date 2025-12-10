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

// Validation for creating admin user by superAdmin
const permissionSchema = joi.object({
    view: joi.boolean().default(false),
    add: joi.boolean().default(false),
    edit: joi.boolean().default(false),
    delete: joi.boolean().default(false),
    promote: joi.boolean().default(false),
    demote: joi.boolean().default(false),
}).unknown(true);

export const createAdminValidation = {
    body: joi.object({
        name: joi.string().min(3).max(20).required().messages({
            'string.min': 'الاسم يجب أن يكون 3 أحرف على الأقل',
            'string.max': 'الاسم يجب أن يكون 20 حرف كحد أقصى',
            'any.required': 'الاسم مطلوب'
        }),
        email: joi.string().email().required().messages({
            'string.email': 'البريد الإلكتروني غير صالح',
            'any.required': 'البريد الإلكتروني مطلوب'
        }),
        phone: joi.string().required().messages({
            'any.required': 'رقم الهاتف مطلوب'
        }),
        password: joi.string().min(6).required().messages({
            'string.min': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
            'any.required': 'كلمة المرور مطلوبة'
        }),
        jobTitle: joi.string().required().messages({
            'any.required': 'الوظيفة مطلوبة'
        }),
        permissions: joi.object({
            slider: permissionSchema,
            products: permissionSchema,
            categories: permissionSchema,
            discounts: permissionSchema,
            users: permissionSchema,
            footer: permissionSchema,
        }).required().messages({
            'any.required': 'الصلاحيات مطلوبة'
        })
    })
};

export const updatePermissionsValidation = {
    params: joi.object({
        userId: generalFields.id.required()
    }),
    body: joi.object({
        jobTitle: joi.string(),
        permissions: joi.object({
            slider: permissionSchema,
            products: permissionSchema,
            categories: permissionSchema,
            discounts: permissionSchema,
            users: permissionSchema,
            footer: permissionSchema,
        })
    })
};
