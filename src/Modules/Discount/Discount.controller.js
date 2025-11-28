// src/Modules/Discount/Discount.controller.js

import { Router } from "express";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "../User/User.authentication.js";
import { validation } from "../../Middlewares/validation.middleware.js";

import * as DiscountsService from "./Discount.service.js";
import * as DiscountsValidation from "./Discount.validation.js";

const router = Router();

/* ============================================================
    ✔ CREATE DISCOUNT
============================================================ */
// router.post(
//     "/createDiscount",
//     authentication({ tokenType: tokenTypeEnum.access }),
//     authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
//     validation(DiscountsValidation.createDiscountValidation),
//     DiscountsService.createDiscount
// );

router.post(
    "/createDiscount",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(DiscountsValidation.createDiscountValidation),
    DiscountsService.createDiscount
);


/* ============================================================
    ✔ DELETE DISCOUNT
============================================================ */
router.delete(
    "/deleteDiscount/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(DiscountsValidation.deleteDiscountValidation),
    DiscountsService.deleteDiscount
);

/* ============================================================
    ✔ get all DISCOUNTS that work now in system
============================================================ */
router.get(
    "/getAllDiscounts",
    // authentication({ tokenType: tokenTypeEnum.access }),
    // authorization({ accessRole: endpoints.everyOne }),
    DiscountsService.getAllDiscounts
);



export default router;
