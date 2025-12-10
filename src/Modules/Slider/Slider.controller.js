import { Router } from "express";
import * as SliderService from "./Slider.service.js";
import { uploadCloud } from "../../Middlewares/uploadCloud.middleware.js";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { endpoints } from "../User/User.authentication.js";
import { canView, canAdd, canEdit, canDelete } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

// Public: Get all slides
controller.get("/", SliderService.getAllSlides);

// Protected: Add slide - requires 'slider.add' permission
controller.post(
    "/add",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canAdd('slider'),
    uploadCloud.array("image"),
    SliderService.addSlide
);

// Protected: Update slide - requires 'slider.edit' permission
controller.put(
    "/update/:id",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('slider'),
    uploadCloud.array("image"),
    SliderService.updateSlide
);

// Protected: Remove image from slide - requires 'slider.delete' permission
controller.delete(
    "/:id/image",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canDelete('slider'),
    SliderService.removeImageFromSlide
);

// Protected: Delete slide - requires 'slider.delete' permission
controller.delete(
    "/delete/:id",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canDelete('slider'),
    SliderService.deleteSlide
);

// Protected: Reorder slides - requires 'slider.edit' permission
controller.put(
    "/reorder",
    authentication(),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('slider'),
    SliderService.reorderSlides
);

export default controller;