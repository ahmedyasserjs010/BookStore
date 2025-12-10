//ANCHOR - Products.controller.js
import { Router } from "express";
import * as ProductsService from "./Products.service.js";
import { endpoints } from "../User/User.authentication.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as ProductsValidation from "./Products.validation.js";
import { uploadCloud } from "../../Middlewares/uploadCloud.middleware.js";
import { canView, canAdd, canEdit, canDelete } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

//ANCHOR - Create new Product - requires 'products.add' permission
controller.post(
    "/createProduct",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canAdd('products'),
    uploadCloud.array("images", 5),
    validation(ProductsValidation.createProductValidation),
    ProductsService.createProduct
);

//ANCHOR - Update Product - requires 'products.edit' permission
controller.put(
    "/updateProduct/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('products'),
    uploadCloud.array("images", 10),
    validation(ProductsValidation.updateProductValidation),
    ProductsService.updateProduct
);

//ANCHOR - Delete Product - requires 'products.delete' permission
controller.delete(
    "/deleteProduct/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canDelete('products'),
    validation(ProductsValidation.deleteProductValidation),
    ProductsService.deleteProduct
);


//SECTION - List Products -------------------------------

// Public: Get products for clients (no auth required)
controller.get(
    "/getProductsForClient",
    ProductsService.getProductsForClients
);

// Protected: Get products for admins - requires 'products.view' permission
controller.get(
    "/getProductsForAdmins",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canView('products'),
    ProductsService.getProductsForAdmins
);

// Public: Get single product for clients
controller.get(
    "/getProductClient/:id",
    ProductsService.getProductByIdForClients
);

// Protected: Get single product for admins - requires 'products.view' permission
controller.get(
    "/getProductAdmin/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canView('products'),
    ProductsService.getProductByIdForAdmins
);

export default controller;
