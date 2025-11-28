import { Router } from "express";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as SubCategoryService from "./SubCategory.service.js";
import * as SubCategoryValidations from "./Subcategory.validation.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

/* ============================================================
    CREATE SUBCATEGORY
============================================================ */
controller.post(
    "/createSubCategory",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(SubCategoryValidations.createSubCategoryValidation),
    SubCategoryService.createSubCategory
);

/* ============================================================
    GET ALL SUBCATEGORIES BY CATEGORY
    (ممكن تستخدمها لعرض فئات فرعية داخل فئة واحدة)
============================================================ */
controller.get(
    "/getSubCategories/:categoryId",
    // authentication({ tokenType: tokenTypeEnum.access }),
    // authorization({ accessRole: endpoints.everyOne }),
    SubCategoryService.getSubCategoriesByCategory
);


// UpdateSubCategory => i want make this end point to update subcategory or update category that belongs to this subcategory
controller.put( 
    "/UpdateSubCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(SubCategoryValidations.updateSubCategoryValidation),
    SubCategoryService.updateSubCategory
);

/* ============================================================
    DELETE SUBCATEGORY
============================================================ */
controller.delete(
    "/deleteSubCategory/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    SubCategoryService.deleteSubCategory
);

export default controller;
