import { Router } from "express";
import * as userService from "./User.service.js";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "./User.authentication.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as userValidations from "./User.validation.js";
import { canView, canDelete } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

controller.get(
    "/getProfile",
    validation(userValidations.tokenValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    userService.getProfile
);

controller.patch(
    "/update-profile",
    validation(userValidations.updateProfileValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    userService.updateProfile
);

controller.post(
    "/make-admin",
    validation(userValidations.tokenValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyBySuperAdmin }),
    userService.makeAdmin
);

controller.post(
    "/remove-admin",
    validation(userValidations.tokenValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyBySuperAdmin }),
    userService.removeAdmin
);

controller.delete(
    "/delete-user/:userId",
    validation(userValidations.deleteUserValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canDelete('users'),
    userService.hardDeleteUser
);

controller.post(
    "/update-password",
    validation(userValidations.updatePasswordValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    userService.updatePassword
);


controller.get(
    "/get-all-users",
    validation(userValidations.tokenValidation), // نتحقق من التوكن فقط
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }), // السماح للأدمن والسوبر أدمن فقط
    canView('users'),
    userService.getAllUsers
);

//SECTION - Create Admin User (SuperAdmin only)
controller.post(
    "/create-admin",
    validation(userValidations.createAdminValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyBySuperAdmin }),
    userService.createAdminUser
);

//SECTION - Update Admin Permissions (SuperAdmin only)
controller.put(
    "/update-permissions/:userId",
    validation(userValidations.updatePermissionsValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyBySuperAdmin }),
    userService.updateAdminPermissions
);

//SECTION - Update User (SuperAdmin only, admin-created users)
controller.put(
    "/update-user/:userId",
    validation(userValidations.updatePermissionsValidation), // Reuse same validation for now
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyBySuperAdmin }),
    userService.updateUser
);

export default controller;