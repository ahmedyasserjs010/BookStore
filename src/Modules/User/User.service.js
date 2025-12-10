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
        message: "تم جلب ملف المستخدم بنجاح",
        data: { user: req.user },
    });
}

export const updateProfile = async (req, res, next) => {
    const { name, phone } = req.body;
    const userId = req.user._id;

    // ✅ لازم يكون فيه بيانات للتحديث
    if (!name && !phone) {
        return next(new Error("يرجى توفير حقل واحد على الأقل للتحديث", { cause: 400 }));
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
        return next(new Error("المستخدم غير موجود أو فشل التحديث", { cause: 404 }));
    }

    // ✅ فك تشفير الموبايل قبل الإرسال
    if (updatedUser.phone) {
        updatedUser.phone = decrypt(updatedUser.phone);
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تحديث الملف الشخصي بنجاح 🎉",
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
        return next(new Error("كلمة المرور القديمة غير صحيحة", { cause: 400 }));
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
        return next(new Error("كلمة المرور الجديدة يجب أن تكون مختلفة عن القديمة", { cause: 400 }));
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
            message: "تم تحديث كلمة المرور بنجاح",
        }) : next({
            statusCode: 404,
            message: "حساب غير صالح",
            cause: 404
        });
}

//SECTION - services for only (superAdmin or admin)
export const hardDeleteUser = async (req, res, next) => {
    const { userId } = req.params;
    const userRole = req.user?.role;

    // التحقق من أن المستخدم الحالي هو superAdmin (بأي كتابة)
    const isSuperAdmin = userRole === roleEnum.superAdmin ||
        userRole?.toLowerCase() === 'superadmin';

    if (!isSuperAdmin) {
        return next(new Error("غير مصرح لك بتنفيذ هذا الإجراء", { cause: 403 }));
    }

    // لا يمكن حذف superAdmin آخر
    const userToDelete = await findById({
        model: UserModel,
        id: userId
    });

    if (userToDelete?.role === roleEnum.superAdmin) {
        return next(new Error("لا يمكن حذف مدير النظام", { cause: 403 }));
    }

    const deletedUser = await deleteOne({ model: UserModel, filter: { _id: userId } });

    return successResponse({
        res,
        statusCode: 200,
        message: "تم حذف المستخدم بنجاح",
        data: { user: deletedUser },
    });
};

//SECTION - services for only (superAdmin)
export const makeAdmin = async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return next(new Error("البريد الإلكتروني مطلوب", { cause: 400 }));
    }
    // ✅ دور على المستخدم بالإيميل
    const user = await findOne({
        model: UserModel,
        filter: { email }
    });

    if (!user) {
        return next(new Error("المستخدم غير موجود", { cause: 404 }));
    }

    // ✅ لو المستخدم بالفعل admin
    if (user.role === roleEnum.admin) {
        return next(new Error("المستخدم مشرف بالفعل", { cause: 400 }));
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
        message: `تم ترقية المستخدم (${email}) إلى مشرف بنجاح 🎉`,
        data: { user: updatedUser },
    });
};

export const removeAdmin = async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return next(new Error("البريد الإلكتروني مطلوب", { cause: 400 }));
    }

    // ✅ دور على المستخدم بالإيميل
    const user = await findOne({
        model: UserModel,
        filter: { email }
    });

    if (!user) {
        return next(new Error("المستخدم غير موجود", { cause: 404 }));
    }
    // ✅ لو المستخدم مش admin
    if (user.role !== roleEnum.admin) {
        return next(new Error("المستخدم ليس مشرفاً", { cause: 400 }));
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
        message: `تم تخفيض رتبة المستخدم (${email}) إلى مستخدم عادي بنجاح 🎉`,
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
        message: "تم جلب جميع المستخدمين بنجاح",
        data: { allUsers: groupedUsers }
    });
};

//SECTION - Create Admin User (SuperAdmin only)
export const createAdminUser = async (req, res, next) => {
    const { name, email, phone, password, jobTitle, permissions } = req.body;

    // التحقق من أن البريد الإلكتروني غير مستخدم
    const existingEmail = await findOne({
        model: UserModel,
        filter: { email }
    });

    if (existingEmail) {
        return next(new Error("البريد الإلكتروني مستخدم بالفعل", { cause: 400 }));
    }

    // التحقق من أن رقم الهاتف غير مستخدم
    const encryptedPhone = encrypt(phone);
    const existingPhone = await findOne({
        model: UserModel,
        filter: { phone: encryptedPhone }
    });

    if (existingPhone) {
        return next(new Error("رقم الهاتف مستخدم بالفعل", { cause: 400 }));
    }

    // تشفير كلمة المرور
    const hashedPassword = await hash({ plainText: password });

    // إنشاء المستخدم الجديد
    const newAdmin = await create({
        model: UserModel,
        data: [{
            name,
            email,
            phone: encryptedPhone,
            password: hashedPassword,
            role: roleEnum.admin,
            jobTitle,
            permissions,
            createdBy: req.user._id, // Track who created this admin
            confirmEmail: new Date() // تأكيد تلقائي للـ admin
        }]
    });

    if (!newAdmin || newAdmin.length === 0) {
        return next(new Error("فشل في إنشاء المستخدم", { cause: 500 }));
    }

    // إخفاء البيانات الحساسة قبل الإرسال
    const adminData = newAdmin[0].toObject();
    delete adminData.password;
    adminData.phone = phone; // إرجاع رقم الهاتف غير مشفر

    return successResponse({
        res,
        statusCode: 201,
        message: "تم إنشاء المستخدم بنجاح 🎉",
        data: { admin: adminData }
    });
};

//SECTION - Update Admin Permissions (SuperAdmin only)
export const updateAdminPermissions = async (req, res, next) => {
    const { userId } = req.params;
    const { permissions, jobTitle } = req.body;

    // التحقق من وجود المستخدم
    const user = await findById({
        model: UserModel,
        id: userId
    });

    if (!user) {
        return next(new Error("المستخدم غير موجود", { cause: 404 }));
    }

    // التحقق من أن المستخدم admin وليس superAdmin
    if (user.role === roleEnum.superAdmin) {
        return next(new Error("لا يمكن تعديل صلاحيات مدير النظام", { cause: 403 }));
    }

    if (user.role === roleEnum.user) {
        return next(new Error("يمكن تعديل صلاحيات الأدمن فقط", { cause: 400 }));
    }

    // تحديث البيانات
    const updateData = {};
    if (permissions) updateData.permissions = permissions;
    if (jobTitle) updateData.jobTitle = jobTitle;

    const updatedUser = await findOneAndUpdate({
        model: UserModel,
        filter: { _id: userId },
        data: updateData,
        options: { new: true, runValidators: true }
    });

    if (!updatedUser) {
        return next(new Error("فشل في تحديث الصلاحيات", { cause: 500 }));
    }

    // إخفاء البيانات الحساسة
    const userData = updatedUser.toObject();
    delete userData.password;
    delete userData.confirmEmailOTP;
    delete userData.forgetPasswordOTP;

    if (userData.phone) {
        try {
            userData.phone = decrypt(userData.phone);
        } catch (error) {
            // تجاهل خطأ فك التشفير
        }
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تحديث الصلاحيات بنجاح 🎉",
        data: { admin: userData }
    });
};

//SECTION - Update User (SuperAdmin only, for admin-created users)
export const updateUser = async (req, res, next) => {
    const { userId } = req.params;
    const { name, phone, jobTitle, permissions } = req.body;

    // التحقق من وجود المستخدم
    const user = await findById({
        model: UserModel,
        id: userId
    });

    if (!user) {
        return next(new Error("المستخدم غير موجود", { cause: 404 }));
    }

    // التحقق من أن المستخدم ليس superAdmin
    if (user.role === roleEnum.superAdmin) {
        return next(new Error("لا يمكن تعديل بيانات مدير النظام", { cause: 403 }));
    }

    // التحقق من أن المستخدم تم إنشاؤه بواسطة admin (createdBy موجود)
    if (!user.createdBy) {
        return next(new Error("لا يمكن تعديل بيانات المستخدمين الذين سجلوا بأنفسهم", { cause: 403 }));
    }

    // تحديث البيانات
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = encrypt(phone);
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle;
    if (permissions) updateData.permissions = permissions;

    const updatedUser = await findOneAndUpdate({
        model: UserModel,
        filter: { _id: userId },
        data: updateData,
        options: { new: true, runValidators: true }
    });

    if (!updatedUser) {
        return next(new Error("فشل في تحديث بيانات المستخدم", { cause: 500 }));
    }

    // إخفاء البيانات الحساسة
    const userData = updatedUser.toObject();
    delete userData.password;
    delete userData.confirmEmailOTP;
    delete userData.forgetPasswordOTP;

    if (userData.phone) {
        try {
            userData.phone = decrypt(userData.phone);
        } catch (error) {
            // تجاهل خطأ فك التشفير
        }
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تحديث بيانات المستخدم بنجاح 🎉",
        data: { user: userData }
    });
};