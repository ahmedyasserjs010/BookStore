// src/Modules/StoreDescription/StoreDescription.controller.js

import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as DescriptionService from "./StoreDescription.service.js";
import * as DescriptionValidations from "./StoreDescription.validation.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

// 1. مسار لإنشاء وصف المتجر (POST) - محمي
controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(DescriptionValidations.descriptionValidation),
    DescriptionService.createStoreDescription
);

// 2. مسار لتحديث وصف المتجر (PUT) - محمي
controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(DescriptionValidations.descriptionValidation),
    DescriptionService.updateStoreDescription
);

// 3. مسار لعرض وصف المتجر (GET) - متاح للجميع
controller.get(
    "/get",
    DescriptionService.getStoreDescription
);

export default controller;