import { Router } from "express";
import * as CartService from "./Cart.service.js";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "../User/User.authentication.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as CartValidation from "./Cart.validation.js";

const controller = Router();

/* ============================================================
   ✔ ADD TO CART
============================================================ */
controller.post(
    "/addToCart",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    validation(CartValidation.addToCartValidation),
    CartService.addToCart
);

/* ============================================================
   ✔ GET USER CART
============================================================ */
controller.get(
    "/getUserCart",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    CartService.getUserCart
);

/* ============================================================
   ✔ UPDATE CART ITEM QUANTITY
============================================================ */
controller.put(
    "/updateCart",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    validation(CartValidation.updateCartValidation),
    CartService.updateCartItemQuantity
);

/* ============================================================
   ✔ REMOVE FROM CART
============================================================ */
controller.delete(
    "/removeFromCart/:productId",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    validation(CartValidation.removeFromCartValidation),
    CartService.removeFromCart
);

/* ============================================================
   ✔ CLEAR CART
============================================================ */
controller.delete(
    "/clearCart",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    CartService.clearCart
);

export default controller;
