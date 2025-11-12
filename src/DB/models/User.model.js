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
        required: true,
        trim: true,
        unique: true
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
            message: "Role must be either 'user' or 'admin'"
        },
        default: roleEnum.user
    },
    confirmEmail: Date,
    confirmEmailOTP: String,
    forgetPasswordOTP: String,
},
    { timestamps: true }
);

export default mongoose.model("User", UserModel);