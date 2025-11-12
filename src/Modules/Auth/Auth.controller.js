//ANCHOR - auth.controller.js
import { Router } from "express";
import { authentication, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import * as AuthService from "./Auth.service.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as AuthValidations from "./Auth.validation.js";


const controller = Router();

controller.post("/register",validation(AuthValidations.signUpValidation) ,AuthService.Register);
controller.post("/login",validation(AuthValidations.loginValidation) ,AuthService.Login);

controller.get(
    "/confirm-email",
    validation(AuthValidations.confirmEmailValidation),
    authentication({ tokenType: tokenTypeEnum.refresh }),
    AuthService.refreshToken
)

controller.patch("/confirm-email",AuthService.confirmEmail)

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

export default controller;