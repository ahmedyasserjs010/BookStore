import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as ShippingService from "./ShippingAndReturns.service.js";
import * as ShippingValidations from "./ShippingAndReturns.validation.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

controller.post(
    "/create",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(ShippingValidations.shippingValidation),
    ShippingService.createShippingAndReturns
);

controller.put(
    "/update",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(ShippingValidations.shippingValidation),
    ShippingService.updateShippingAndReturns
);

controller.get(
    "/get",
    ShippingService.getShippingAndReturns
);

export default controller;
