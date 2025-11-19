// src/Modules/DiscountSettings/DiscountSettings.controller.js

import { Router } from "express";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "../User/User.authentication.js";
import { validation } from "../../Middlewares/validation.middleware.js";

import * as DiscountSettingsService from "./DiscountSettings.service.js";
// import * as DiscountSettingsValidation from "./DiscountSettings.validation.js";
import { updatePriorityModeValidation } from "./DiscountSettings.validation.js";

const router = Router();

/* ============================================================
   ✔ 1) GET CURRENT PRIORITY MODE  
============================================================ */
router.get(
    "/getPriorityMode",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    DiscountSettingsService.getPriorityMode
);

/* ============================================================
   ✔ 2) UPDATE PRIORITY MODE  
============================================================ */
router.put(
    "/updatePriorityMode",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(updatePriorityModeValidation),
    DiscountSettingsService.updatePriorityMode
);

export default router;
