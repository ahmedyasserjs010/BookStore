// src/Modules/Discount/Discount.controller.js

import { Router } from "express";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "../User/User.authentication.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import { canView, canAdd, canDelete } from "../../Middlewares/checkPermission.middleware.js";

import * as DiscountsService from "./Discount.service.js";
import * as DiscountsValidation from "./Discount.validation.js";

const router = Router();

/* ============================================================
    ✔ CREATE DISCOUNT - requires 'discounts.add' permission
============================================================ */
router.post(
    "/createDiscount",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canAdd('discounts'),
    validation(DiscountsValidation.createDiscountValidation),
    DiscountsService.createDiscount
);


/* ============================================================
    ✔ DELETE DISCOUNT - requires 'discounts.delete' permission
============================================================ */
router.delete(
    "/deleteDiscount/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canDelete('discounts'),
    validation(DiscountsValidation.deleteDiscountValidation),
    DiscountsService.deleteDiscount
);

/* ============================================================
    ✔ GET ALL DISCOUNTS (Public - no permission required)
============================================================ */
router.get(
    "/getAllDiscounts",
    DiscountsService.getAllDiscounts
);


export default router;
