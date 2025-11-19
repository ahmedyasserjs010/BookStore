import { Router } from "express";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as CategoryService from "./Category.service.js";
import * as CategoryValidations from "./Category.validation.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

controller.post(
    "/createCategory",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(CategoryValidations.createCategoryValidation),
    CategoryService.createCategory
);

controller.get(
    "/getAllCategoriesWithSub",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    CategoryService.getCategoriesWithSubCategories
);


controller.get(
    "/getAllCategories",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    CategoryService.getAllCategories
);

controller.get(
    "/getCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.everyOne }),
    CategoryService.getCategoryById
);

controller.put(
    "/updateCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(CategoryValidations.createCategoryValidation),
    CategoryService.updateCategory
);

controller.delete(
    "/deleteCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    CategoryService.deleteCategory
);


export default controller;
