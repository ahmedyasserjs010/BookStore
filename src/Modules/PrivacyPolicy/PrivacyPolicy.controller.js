import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as PolicyService from "./PrivacyPolicy.service.js";
import * as PolicyValidations from "./PrivacyPolicy.validation.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(PolicyValidations.policyValidation),
    PolicyService.createPrivacyPolicy
);

controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(PolicyValidations.policyValidation),
    PolicyService.updatePrivacyPolicy
);

controller.get(
    "/get",
    PolicyService.getPrivacyPolicy
);

export default controller;
