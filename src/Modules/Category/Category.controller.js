import { Router } from "express";
import * as categoryService from "./Category.service.js";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as validators from "./Category.validation.js";
import { fileUpload } from "../../Utils/multer.utils.js";
import { endpoints } from "../User/User.authentication.js";
import { canAdd, canEdit, canDelete } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

controller.post(
    "/createCategory",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canAdd('categories'),
    fileUpload().single("image"),
    validation(validators.createCategoryValidation),
    categoryService.createCategory
);

controller.get(
    "/getAllCategories",
    categoryService.getAllCategories
);

controller.get(
    "/getAllCategoriesWithSub",
    categoryService.getCategoriesWithSubCategories
);

controller.get(
    "/getCategory/:id",
    categoryService.getCategoryById
);

controller.put(
    "/updateCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('categories'),
    fileUpload().single("image"),
    // validation(validators.updateCategoryValidation), 
    categoryService.updateCategory
);

controller.delete(
    "/deleteCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canDelete('categories'),
    categoryService.deleteCategory
);

export default controller;
