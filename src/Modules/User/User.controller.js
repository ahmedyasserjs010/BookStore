import { Router } from "express";
import * as userService from "./User.service.js";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "./User.authentication.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as userValidations from "./User.validation.js";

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
    userService.getAllUsers
);


export default controller;