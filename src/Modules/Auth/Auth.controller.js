//ANCHOR - auth.controller.js
import { Router } from "express";
import { authentication, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import * as AuthService from "./Auth.service.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as AuthValidations from "./Auth.validation.js";


const controller = Router();

controller.post("/register", validation(AuthValidations.signUpValidation), AuthService.Register);
controller.post("/login", validation(AuthValidations.loginValidation), AuthService.Login);

controller.post(
    "/refresh-token",
    authentication({ tokenType: tokenTypeEnum.refresh }),
    AuthService.refreshToken
);

controller.patch("/confirm-email", AuthService.confirmEmail)

controller.patch(
    "/forgot-password",
    validation(AuthValidations.forgotPasswordValidation),
    AuthService.forgotPassword
)

controller.post(
    "/reset-password",
    validation(AuthValidations.resetPasswordValidation),
    AuthService.resetPassword
)

controller.post(
    "/logout",
    validation(AuthValidations.logoutValidation),
    authentication({ tokenType: tokenTypeEnum.access }),
    AuthService.logout
)

controller.patch(
    "/change-password",
    validation(AuthValidations.changePasswordValidation),
    // create middleware function print " hi "
    (req, res, next) => {
        console.log("hi11");
        next();
    },
    authentication({ tokenType: tokenTypeEnum.access }),
    // create middleware function print " hi "
    (req, res, next) => {
        console.log("hi22");
        next();
    },
    AuthService.changePassword
);


export default controller;