import UserModel, { roleEnum } from "../../DB/models/User.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { create, deleteOne, findById, findOne, findOneAndUpdate } from "../../DB/DB.Service.js";
import { decrypt, encrypt } from "../../Utils/Secure/cryption.utils.js";
import { compare, hash } from "../../Utils/Secure/hash.utils.js";
import { logoutEnum } from "../../Utils/Secure/token.utils.js";
import { tokenModel } from "../../DB/models/Token.model.js";
// import { compare } from "bcryptjs";

//SECTION - services for (all users)
export const getProfile = async (req, res, next) => {

    req.user.phone = decrypt(req.user.phone);

    return successResponse({
        res,
        statusCode: 200,
        message: "User profile fetched successfully",
        data: { user: req.user },
    });
}

export const updateProfile = async (req, res, next) => {
    const { name, phone } = req.body;
    const userId = req.user._id;

    // ✅ لازم يكون فيه بيانات للتحديث
    if (!name && !phone) {
        return next(new Error("Please provide at least one field to update", { cause: 400 }));
    }

    // ✅ إعداد الداتا اللي هتتحدث
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = encrypt(phone);

    // ✅ تنفيذ التحديث باستخدام findOneAndUpdate (بترجع اليوزر بعد التحديث)
    const updatedUser = await findOneAndUpdate({
        model: UserModel,
        filter: { _id: userId },
        data: updateData,
        options: { new: true, runValidators: true },
    });

    // ✅ لو المستخدم مش موجود
    if (!updatedUser) {
        return next(new Error("User not found or update failed", { cause: 404 }));
    }

    // ✅ فك تشفير الموبايل قبل الإرسال
    if (updatedUser.phone) {
        updatedUser.phone = decrypt(updatedUser.phone);
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "Profile updated successfully 🎉",
        data: { user: updatedUser },
    });
};

export const updatePassword = async (req, res, next) => {
    const { oldPassword, password, flag } = req.body;
    //ANCHOR - DEBUG INFO
    console.log("🟢 oldPassword from body:", oldPassword);
    console.log("🟣 hashedPassword from DB:", req.user.password);
    // تجربة المقارنة
    const isMatch = await compare({
        plainText: oldPassword,
        hash: req.user.password
    });

    if (!isMatch) {
        return next(new Error("Old password is incorrect", { cause: 400 }));
    }

    let updateData = {};
    switch (flag) {
        case logoutEnum.logoutFromAllDevices:
            updateData.changeCradentialsTime = new Date();
            break;
        case logoutEnum.logout:
            await create({
                model: tokenModel,
                data: [
                    {
                        jti: req.decoded.jti,
                        userId: req.user._id,
                        expiresIn: Date.now() - (req.decoded.iat * 1000),
                    }
                ]
            });
            break;
        default:
            break;
    }

    // تحقق إن الجديدة مختلفة عن القديمة
    if (oldPassword === password) {
        return next(new Error("New password must be different from old password", { cause: 400 }));
    }

    const updatedPassword = await findOneAndUpdate({
        model: UserModel,
        filter: {
            _id: req.user._id
        },
        data: {
            password: await hash({ plainText: password }),
            ...updateData
        },
    });



    return updatedPassword
        ? successResponse({
            res,
            statusCode: 200,
            message: "Password updated successfully ",
        }) : next({
            statusCode: 404,
            message: "Invalid account",
            cause: 404
        });
}

//SECTION - services for only (superAdmin or admin)
export const hardDeleteUser = async (req, res, next) => {
    const { userId, role } = req.params;

    if (role !== roleEnum.superAdmin) {
        return next(new Error("You are not authorized to perform this action", { cause: 403 }));
    }

    const deletedUser = await deleteOne({ model: UserModel, filter: { _id: userId } });

    return successResponse({
        res,
        statusCode: 200,
        message: "User deleted successfully",
        data: { user: deletedUser },
    });
};

//SECTION - services for only (superAdmin)
export const makeAdmin = async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return next(new Error("Email is required", { cause: 400 }));
    }
    // ✅ دور على المستخدم بالإيميل
    const user = await findOne({
        model: UserModel,
        filter: { email }
    });

    if (!user) {
        return next(new Error("User not found", { cause: 404 }));
    }

    // ✅ لو المستخدم بالفعل admin
    if (user.role === roleEnum.admin) {
        return next(new Error("User is already an admin", { cause: 400 }));
    }

    // ✅ تحديث الـ role إلى admin
    const updatedUser = await findOneAndUpdate({
        model: UserModel,
        filter: { email },
        data: { role: roleEnum.admin },
        options: { new: true, runValidators: true },
    });

    // ✅ رجع الرد الناجح
    return successResponse({
        res,
        statusCode: 200,
        message: `User (${email}) has been promoted to admin successfully 🎉`,
        data: { user: updatedUser },
    });
};

export const removeAdmin = async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return next(new Error("Email is required", { cause: 400 }));
    }

    // ✅ دور على المستخدم بالإيميل
    const user = await findOne({
        model: UserModel,
        filter: { email }
    });

    if (!user) {
        return next(new Error("User not found", { cause: 404 }));
    }
    // ✅ لو المستخدم مش admin
    if (user.role !== roleEnum.admin) {
        return next(new Error("User is not an admin", { cause: 400 }));
    }

    // ✅ تحديث الـ role إلى user
    const updatedUser = await findOneAndUpdate({
        model: UserModel,
        filter: { email },
        data: { role: roleEnum.user },
        options: { new: true, runValidators: true },
    });

    // ✅ رجع الرد الناجح
    return successResponse({
        res,
        statusCode: 200,
        message: `User (${email}) has been demoted to user successfully 🎉`,
        data: { user: updatedUser },
    });
};

//SECTION - Get All Users (Grouped or List)
export const getAllUsers = async (req, res, next) => {
    // 1. جلب جميع المستخدمين من قاعدة البيانات
    const users = await UserModel.find({});

    // 2. تجهيز مصفوفات لتصنيف المستخدمين حسب النوع (اختياري، يمكنك إرجاعهم كقائمة واحدة)
    const groupedUsers = {
        superAdmin: [],
        admin: [],
        user: []
    };

    // 3. المرور على المستخدمين لفك تشفير الهاتف وتوزيعهم
    users.forEach(user => {
        const userData = user.toObject(); // تحويل المستند لكائن عادي للتعديل عليه
        
        // فك تشفير الهاتف إذا كان مشفراً
        if (userData.phone) {
            try {
                userData.phone = decrypt(userData.phone);
            } catch (error) {
                // في حال كان الهاتف غير مشفر أو حدث خطأ نتجاوزه
            }
        }

        // إخفاء كلمة المرور والـ OTP للأمان
        delete userData.password;
        delete userData.confirmEmailOTP;
        delete userData.forgetPasswordOTP;

        // إضافة المستخدم للقائمة المناسبة حسب دوره
        if (groupedUsers[userData.role]) {
            groupedUsers[userData.role].push(userData);
        }
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "All users fetched successfully",
        data: { allUsers: groupedUsers }
    });
};