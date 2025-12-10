// src/Modules/StoreDescription/StoreDescription.controller.js

import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as DescriptionService from "./StoreDescription.service.js";
import * as DescriptionValidations from "./StoreDescription.validation.js";
import { endpoints } from "../User/User.authentication.js";
import { canEdit } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

// Protected: Create Store Description - requires 'footer.edit' permission
controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(DescriptionValidations.descriptionValidation),
    DescriptionService.createStoreDescription
);

// Protected: Update Store Description - requires 'footer.edit' permission
controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(DescriptionValidations.descriptionValidation),
    DescriptionService.updateStoreDescription
);

// Public: Get Store Description
controller.get(
    "/get",
    DescriptionService.getStoreDescription
);

export default controller;