import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as PolicyService from "./PrivacyPolicy.service.js";
import * as PolicyValidations from "./PrivacyPolicy.validation.js";
import { endpoints } from "../User/User.authentication.js";
import { canEdit } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

// Protected: Create Privacy Policy - requires 'footer.edit' permission
controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(PolicyValidations.policyValidation),
    PolicyService.createPrivacyPolicy
);

// Protected: Update Privacy Policy - requires 'footer.edit' permission
controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(PolicyValidations.policyValidation),
    PolicyService.updatePrivacyPolicy
);

// Public: Get Privacy Policy
controller.get(
    "/get",
    PolicyService.getPrivacyPolicy
);

export default controller;
