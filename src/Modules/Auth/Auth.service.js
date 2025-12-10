//src/Modules/Auth/Auth.service.js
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
        return next(new Error("جميع الحقول مطلوبة", { cause: 400 }));
    }

    let user = await findOne({ model: UserModel, filter: { email } });
    if (user) {
        return next(new Error("المستخدم موجود بالفعل", { cause: 409 }));
    }

    //ANCHOR - Hash password
    const hashedPassword = await hash({ plainText: password });
    //ANCHOR - Encrypt phone
    const encryptedPhone = encrypt(phone);
    //ANCHOR - Generate OTP
    const code = customAlphabet('0123456789', process.env.OTP_LENGTH)();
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
        message: "تم تسجيل المستخدم بنجاح 🙋🏻‍♂️",
        data: newUser,
    });
}

export const Login = async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new Error("جميع الحقول مطلوبة", { cause: 400 }));
    }

    const user = await findOne({ model: UserModel, filter: { email } });
    if (!user) {
        return next(new Error("المستخدم غير موجود", { cause: 404 }));
    }

    //ANCHOR - compare password
    const isPasswordMatch = await compare({ plainText: password, hash: user.password });
    if (!isPasswordMatch) {
        return next(new Error("كلمة المرور غير صحيحة", { cause: 401 }));
    }

    //ANCHOR - check Confirmation Email OTP
    if (!user.confirmEmail) {
        return next(new Error("يرجى تأكيد بريدك الإلكتروني أولاً", { cause: 401 }));
    }

    // ✅ 5. حدد التوقيع المناسب بناءً على الدور

    const newCredentials = await getNewTokenCradentials(user);

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تسجيل الدخول بنجاح 🎉",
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
        message: "تم إنشاء رمز التحديث بنجاح",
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
        return next(new Error("المستخدم غير موجود أو البريد مؤكد بالفعل", { cause: 404 }));
    }
    //ANCHOR - compare otp
    const isOtpMatch = await compare({ plainText: otp, hash: user.confirmEmailOTP });
    if (!isOtpMatch) {
        return next(new Error("رمز التحقق غير صحيح", { cause: 400 }));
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
        message: "تم تأكيد البريد الإلكتروني بنجاح",
    });
}

export const forgotPassword = async (req, res, next) => {
    const { email } = req.body;
    //ANCHOR - Generate OTP
    const otp = customAlphabet('1234567890', 6)();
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
        return next(new Error("المستخدم غير موجود أو البريد غير مؤكد", { cause: 404 }));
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
        message: "تفقد بريدك الإلكتروني لإعادة تعيين كلمة المرور"
    });
}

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
        return next(new Error("حساب غير صالح", { cause: 404 }));
    }

    //ANCHOR - Compare OTP
    if (!await compare({ plainText: otp, hash: user.forgetPasswordOTP })) {
        return next(new Error("رمز التحقق غير صحيح", { cause: 400 }));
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
        message: "تم إعادة تعيين كلمة المرور بنجاح 🔐"
    });
}

export const logout = async (req, res, next) => {
    const { flag } = req.body;
    let status = 200;
    let message = "تم تسجيل الخروج بنجاح ✅"; // default message

    switch (flag) {
        case logoutEnum.logoutFromAllDevices:
            await updateOne({
                model: UserModel,
                filter: { _id: req.user._id },
                data: {
                    changeCradentialsTime: Date.now(),
                },
            });
            message = "تم تسجيل الخروج من جميع الأجهزة بنجاح ✅";
            break;

        case logoutEnum.logout:
            // في دالة logout - case logoutEnum.logout
            await create({
                model: tokenModel,
                data: [{
                    jti: req.decoded.jti,
                    userId: req.user._id,
                    // نقوم بتحويل الـ exp من ثواني إلى تاريخ (Date Object)
                    expireAt: new Date(req.decoded.exp * 1000)
                }]
            });
            status = 201;
            message = "تم تسجيل الخروج بنجاح ✅";
            break;

        default:
            message = "لا تزال مسجل الدخول 😴";
            break;
    }

    return successResponse({
        res,
        statusCode: status,
        message
    });
};

// ANCHOR - Change Password
export const changePassword = async (req, res, next) => {
    const { oldPassword, newPassword, newConfirmPassword } = req.body;

    // 1) تأكد من وجود كل الداتا
    if (!oldPassword || !newPassword || !newConfirmPassword) {
        return next(new Error("جميع الحقول مطلوبة", { cause: 400 }));
    }

    // 2) تأكيد تطابق الباسورد الجديد
    if (newPassword !== newConfirmPassword) {
        return next(new Error("تأكيد كلمة المرور يجب أن يتطابق مع كلمة المرور الجديدة", { cause: 400 }));
    }

    // 3) هات اليوزر من req.user (من الميدل وير)
    const user = await findOne({
        model: UserModel,
        filter: { _id: req.user._id }
    });

    if (!user) {
        return next(new Error("المستخدم غير موجود", { cause: 404 }));
    }

    // 4) تأكيد صحة الباسورد القديم
    const isOldPasswordCorrect = await compare({
        plainText: oldPassword,
        hash: user.password
    });

    if (!isOldPasswordCorrect) {
        return next(new Error("كلمة المرور القديمة غير صحيحة", { cause: 401 }));
    }

    // 5) منع استخدام نفس الباسورد الحالي
    const isSamePassword = await compare({
        plainText: newPassword,
        hash: user.password
    });

    if (isSamePassword) {
        return next(new Error("كلمة المرور الجديدة يجب أن تكون مختلفة عن كلمة المرور القديمة", { cause: 400 }));
    }

    // 6) هاش باسورد الجديد
    const hashedNewPassword = await hash({ plainText: newPassword });

    // 7) Update user password
    await updateOne({
        model: UserModel,
        filter: { _id: user._id },
        data: {
            password: hashedNewPassword,
            changeCradentialsTime: Date.now(), // Logout all devices automatically
            $inc: { __v: 1 }
        }
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تغيير كلمة المرور بنجاح 🔐",
    });
};
