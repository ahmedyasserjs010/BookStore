//ANCHOR  - UserModel
import mongoose from "mongoose";

export const roleEnum = {
    user: "user",
    admin: "admin",
    superAdmin: "superAdmin"
}


const UserModel = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minLength: [
            3,
            "Name must be at least 3 characters long"
        ],
        maxLength: [
            20,
            "Name must be at most 20 characters long"
        ],
    },
    email: {
        type: String,
        required: false, // Not required for admin users created by superAdmin
        trim: true,
        unique: true,
        sparse: true // Allow multiple null values
    },
    password: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true
    },
    role: {
        type: String,
        enum: {
            values: Object.values(roleEnum),
            message: "Role must be either 'user', 'admin', or 'superAdmin'"
        },
        default: roleEnum.user
    },
    // وظيفة المستخدم (للـ admin فقط)
    jobTitle: {
        type: String,
        default: null
    },
    // صلاحيات المستخدم (للـ admin فقط)
    permissions: {
        slider: {
            view: { type: Boolean, default: false },
            add: { type: Boolean, default: false },
            edit: { type: Boolean, default: false },
            delete: { type: Boolean, default: false }
        },
        products: {
            view: { type: Boolean, default: false },
            add: { type: Boolean, default: false },
            edit: { type: Boolean, default: false },
            delete: { type: Boolean, default: false }
        },
        categories: {
            view: { type: Boolean, default: false },
            add: { type: Boolean, default: false },
            edit: { type: Boolean, default: false },
            delete: { type: Boolean, default: false }
        },
        discounts: {
            view: { type: Boolean, default: false },
            add: { type: Boolean, default: false },
            delete: { type: Boolean, default: false }
        },
        users: {
            view: { type: Boolean, default: false },
            promote: { type: Boolean, default: false },
            demote: { type: Boolean, default: false },
            delete: { type: Boolean, default: false }
        },
        footer: {
            view: { type: Boolean, default: false },
            edit: { type: Boolean, default: false }
        }
    },
    // Track who created this user (null for self-registered, admin ID for admin-created)
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    confirmEmail: Date,
    confirmEmailOTP: String,
    forgetPasswordOTP: String,
},
    { timestamps: true }
);

export default mongoose.model("User", UserModel);