import { Router } from "express";
import * as WishlistService from "./Wishlist.service.js";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "../User/User.authentication.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as WishlistValidation from "./Wishlist.validation.js";

const controller = Router();

/* ============================================================
   ✔ ADD TO WISHLIST
============================================================ */
controller.post(
    "/addToWishlist",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    validation(WishlistValidation.addToWishlistValidation),
    WishlistService.addToWishlist
);

/* ============================================================
   ✔ GET USER WISHLIST
============================================================ */
controller.get(
    "/getUserWishlist",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    WishlistService.getUserWishlist
);

/* ============================================================
   ✔ REMOVE FROM WISHLIST
============================================================ */
controller.delete(
    "/removeFromWishlist/:productId",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    validation(WishlistValidation.removeFromWishlistValidation),
    WishlistService.removeFromWishlist
);

/* ============================================================
   ✔ CLEAR WISHLIST
============================================================ */
controller.delete(
    "/clearWishlist",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    WishlistService.clearWishlist
);

export default controller;
