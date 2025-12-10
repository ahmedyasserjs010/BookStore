import { Router } from "express";
import * as subCategoryService from "./subCategory.service.js";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as validators from "./subCategory.validation.js";
import { endpoints } from "../User/User.authentication.js";
import { canAdd, canEdit, canDelete } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

controller.post(
    "/createSubCategory",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canAdd('categories'),
    validation(validators.createSubCategoryValidation),
    subCategoryService.createSubCategory
);

controller.get(
    "/getSubCategories/:categoryId",
    subCategoryService.getSubCategoriesByCategory
);

controller.put(
    "/updateSubCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('categories'),
    validation(validators.updateSubCategoryValidation),
    subCategoryService.updateSubCategory
);

controller.delete(
    "/deleteSubCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canDelete('categories'),
    subCategoryService.deleteSubCategory
);

export default controller;
