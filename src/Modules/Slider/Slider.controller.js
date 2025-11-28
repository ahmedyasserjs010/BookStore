import { Router } from "express";
import * as SliderService from "./Slider.service.js";
import { uploadCloud } from "../../Middlewares/uploadCloud.middleware.js";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

controller.get("/", SliderService.getAllSlides);

controller.post(
    "/add",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    uploadCloud.array("image"),
    SliderService.addSlide
);

controller.put(
    "/update/:id",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    uploadCloud.array("image"),
    SliderService.updateSlide
);

controller.delete(
    "/:id/image",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    SliderService.removeImageFromSlide
);

controller.delete(
    "/delete/:id",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    SliderService.deleteSlide
);

controller.put(
    "/reorder",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    SliderService.reorderSlides
);

export default controller;