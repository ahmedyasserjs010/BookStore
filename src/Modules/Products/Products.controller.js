//ANCHOR - books.controller.js
import { Router } from "express";
import * as ProductsService from "./Products.service.js";
import { endpoints } from "../User/User.authentication.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as ProductsValidation from "./Products.validation.js";
import { uploadCloud } from "../../Middlewares/uploadCloud.middleware.js";


const controller = Router();

//ANCHOR - create new Products
controller.post(
    "/createProduct",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    uploadCloud.array("images", 10),
    validation(ProductsValidation.createProductValidation),
    ProductsService.createProduct
);

controller.put(
    "/updateProduct/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    uploadCloud.array("images", 10),
    validation(ProductsValidation.updateProductValidation),
    ProductsService.updateProduct
);

controller.delete(
    "/deleteProduct/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(ProductsValidation.deleteProductValidation),
    ProductsService.deleteProduct
);


//SECTION - list Products -------------------------------


controller.get(
    "/getProductsForClients",
    ProductsService.getProductsForClients
);

controller.get(
    "/getProductsForAdmins",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    ProductsService.getProductsForAdmins
);

controller.get(
    "/getProductClient/:id",
    ProductsService.getProductByIdForClients
);

controller.get(
    "/getProductAdmin/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    ProductsService.getProductByIdForAdmins
);





export default controller;


// controller.delete("/deleteBook/:bookId", BooksService.deleteBook);


// //ANCHOR - get all books
// controller.get("/getAllBooks", BooksService.getAllBooks);

// //ANCHOR - get Products by id
// controller.get("/getBookById/:bookId", BooksService.getBookById);


