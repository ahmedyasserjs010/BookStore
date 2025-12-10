import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as TermsService from "./TermsOfUse.service.js";
import * as TermsValidations from "./TermsOfUse.validation.js";
import { endpoints } from "../User/User.authentication.js";
import { canEdit } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

// Protected: Create Terms of Use - requires 'footer.edit' permission
controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(TermsValidations.termsValidation),
    TermsService.createTermsOfUse
);

// Protected: Update Terms of Use - requires 'footer.edit' permission
controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(TermsValidations.termsValidation),
    TermsService.updateTermsOfUse
);

// Public: Get Terms of Use
controller.get(
    "/get",
    TermsService.getTermsOfUse
);

export default controller;
