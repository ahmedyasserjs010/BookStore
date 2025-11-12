import UserModel, { roleEnum } from "../../DB/models/User.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findOne, create, updateOne, findOneAndUpdate } from "../../DB/DB.Service.js";
import { hash, compare } from "../../Utils/Secure/hash.utils.js";
import { encrypt } from "../../Utils/Secure/cryption.utils.js";
import { getNewTokenCradentials, getSignature, logoutEnum, signatureEnum, signToken } from "../../Utils/Secure/token.utils.js";
import { emailEvent } from "../../Utils/events/events.utils.js";
import { customAlphabet } from "nanoid";
import { tokenModel } from "../../DB/models/Token.model.js";


export const Register = async (req, res, next) => {
    const { name, email, password, confirmPassword, phone, role } = req.body;

    if (!email || !password || !name || !confirmPassword || !phone) {
        return next(new Error("All fields are required", { cause: 400 }));
    }

    let user = await findOne({ model: UserModel, filter: { email } });
    if (user) {
        return next(new Error("User already exists", { cause: 409 }));
    }

    //ANCHOR - Hash password
    const hashedPassword = await hash({ plainText: password });
    //ANCHOR - Encrypt phone
    const encryptedPhone = encrypt(phone);
    //ANCHOR - Generate OTP
    const code = customAlphabet('0123456789', 6)();
    const hashOTP = await hash({ plainText: code.toString() });
    //ANCHOR - Send confirmation email
    emailEvent.emit('confirmEmail', { to: email, otp: code, name })

    const newUser = await create({
        model: UserModel,
        data: [{
            name,
            email,
            password: hashedPassword,
            confirmPassword,
            phone: encryptedPhone,
            role,
            confirmEmailOTP: hashOTP
        }],
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "User registered successfully 🙋🏻‍♂️",
        data: newUser,
    });
}

export const Login = async (req, res, next) => {
    const { email, password, phone } = req.body;

    if (!email || !password || !phone) {
        return next(new Error("All fields are required", { cause: 400 }));
    }

    const user = await findOne({ model: UserModel, filter: { email } });
    if (!user) {
        return next(new Error("User not found", { cause: 404 }));
    }

    //ANCHOR - compare password
    const isPasswordMatch = await compare({ plainText: password, hash: user.password });
    if (!isPasswordMatch) {
        return next(new Error("Invalid password", { cause: 401 }));
    }

    //ANCHOR - check Confirmation Email OTP
    if (!user.confirmEmail) {
        return next(new Error("Please confirm your email first", { cause: 401 }));
    }

    // ✅ 5. حدد التوقيع المناسب بناءً على الدور

    const newCredentials = await getNewTokenCradentials(user);

    return successResponse({
        res,
        statusCode: 200,
        message: "Login successfully 🎉",
        data: { newCredentials },
    });
}

export const refreshToken = async (req, res, next) => {
    const user = req.user;
    // ✅ . حدد التوقيع المناسب بناءً على الدور
    const newCredentials = await getNewTokenCradentials(user);

    return successResponse({
        res,
        statusCode: 200,
        message: "Refresh token generated successfully",
        data: { newCredentials },
    });
}

export const confirmEmail = async (req, res, next) => {
    const { email, otp } = req.body;

    // ANCHOR - Find user by email
    const user = await findOne({
        model: UserModel, filter: {
            email,
            confirmEmail: { $exists: false },
            confirmEmailOTP: { $exists: true },
        }
    });

    if (!user) {
        return next(new Error("User not found or email already confirmed", { cause: 404 }));
    }
    //ANCHOR - compare otp
    const isOtpMatch = await compare({ plainText: otp, hash: user.confirmEmailOTP });
    if (!isOtpMatch) {
        return next(new Error("Invalid OTP", { cause: 400 }));
    }

    await updateOne({
        model: UserModel,
        filter: { email },
        data: {
            confirmEmail: Date.now(),
            $unset: { confirmEmailOTP: true },
            $inc: { __v: 1 }
        }
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "Email confirmed successfully",
    });
}

export const forgotPassword = async (req, res, next) => {
    const { email } = req.body;
    //ANCHOR - Generate OTP
    const otp = await customAlphabet('1234567890', 6)();
    const hashOTP = await hash({ plainText: otp });

    const user = await findOneAndUpdate({
        model: UserModel,
        filter: {
            email,
            confirmEmail: { $exists: true },
        },
        data: {
            forgetPasswordOTP: hashOTP
        }
    });

    if (!user) {
        return next(new Error("User not found, or email not confirmed", { cause: 404 }));
    }

    //ANCHOR - Send Email
    emailEvent.emit('forgotPassword', {
        to: email,
        firstName: user.name,
        otp
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "Check your email to reset your password ."
    });
}

//ANCHOR - Reset Password
export const resetPassword = async (req, res, next) => {
    const { email, otp, newPassword, newConfirmPassword } = req.body;

    const user = await findOne({
        model: UserModel,
        filter: {
            email,
            confirmEmail: { $exists: true },
            forgetPasswordOTP: { $exists: true }
        }
    });

    if (!user) {
        return next(new Error("Invalid Account", { cause: 404 }));
    }

    //ANCHOR - Compare OTP
    if (!await compare({ plainText: otp, hash: user.forgetPasswordOTP })) {
        return next(new Error("Invalid OTP", { cause: 400 }));
    }

    //ANCHOR - New Hashing Password
    const hashingPassword = await hash({ plainText: newPassword });

    //ANCHOR - Update user password
    await updateOne({
        model: UserModel,
        filter: { email },
        data: {
            password: hashingPassword,
            $unset: { forgetPasswordOTP: 1 },
            $inc: { __v: 1 }
        }
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "Password reset successfully 🔐 ."
    });
}

export const logout = async (req, res, next) => {
    const { flag } = req.body;
    let status = 200;
    let message = "Logged out successfully ✅"; // default message

    switch (flag) {
        case logoutEnum.logoutFromAllDevices:
            await updateOne({
                model: UserModel,
                filter: { _id: req.user._id },
                data: {
                    changeCradentialsTime: Date.now(),
                },
            });
            message = "Logged out from all devices successfully ✅";
            break;

        case logoutEnum.logout:
            await create({
                model: tokenModel,
                data: [{
                    jti: req.decoded.jti,
                    userId: req.user._id,
                    expiresIn: req.decoded.exp * 1000 - Date.now(),
                    // expiresIn: Date.now() - req.decoded.exp
                }]
            });
            status = 201;
            message = "Logged out successfully ✅";
            break;

        default:
            message = "You are still logged in 😴";
            break;
    }

    return successResponse({
        res,
        statusCode: status,
        message
    });
};
