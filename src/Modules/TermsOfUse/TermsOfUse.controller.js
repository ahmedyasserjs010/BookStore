import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as TermsService from "./TermsOfUse.service.js";
import * as TermsValidations from "./TermsOfUse.validation.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(TermsValidations.termsValidation),
    TermsService.createTermsOfUse
);

controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(TermsValidations.termsValidation),
    TermsService.updateTermsOfUse
);

controller.get(
    "/get",
    TermsService.getTermsOfUse
);

export default controller;
