import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as ShippingService from "./ShippingAndReturns.service.js";
import * as ShippingValidations from "./ShippingAndReturns.validation.js";
import { endpoints } from "../User/User.authentication.js";
import { canEdit } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

// Protected: Create Shipping Policy - requires 'footer.edit' permission
controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(ShippingValidations.shippingValidation),
    ShippingService.createShippingAndReturns
);

// Protected: Update Shipping Policy - requires 'footer.edit' permission
controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(ShippingValidations.shippingValidation),
    ShippingService.updateShippingAndReturns
);

// Public: Get Shipping Policy
controller.get(
    "/get",
    ShippingService.getShippingAndReturns
);

export default controller;
