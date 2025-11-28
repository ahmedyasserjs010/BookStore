import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { cloudinary } from "./Cloudinary/cloudinary.utils.js";

// File validation types
export const fileValidation = {
    image: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
    pdf: ["application/pdf"],
    video: ["video/mp4", "video/avi", "video/mkv"],
};

// Multer configuration for file uploads
export const fileUpload = (allowedTypes = fileValidation.image) => {
    const storage = new CloudinaryStorage({
        cloudinary,
        params: async (req, file) => {
            // Determine folder based on file type or route
            let folder = "Ecommerce/General";

            if (req.baseUrl.includes("slider")) {
                folder = "Ecommerce/Sliders";
            } else if (req.baseUrl.includes("product")) {
                folder = "Ecommerce/Products";
            } else if (req.baseUrl.includes("category")) {
                folder = "Ecommerce/Categories";
            }

            return {
                folder,
                allowed_formats: ["jpg", "jpeg", "png", "webp"],
                transformation: [{ quality: "auto", fetch_format: "auto" }],
            };
        },
    });

    return multer({
        storage,
        limits: {
            fileSize: 5 * 1024 * 1024, // 5MB
        },
        fileFilter: (req, file, cb) => {
            if (allowedTypes.includes(file.mimetype)) {
                cb(null, true);
            } else {
                cb(new Error(`Invalid file type. Allowed: ${allowedTypes.join(", ")}`), false);
            }
        },
    });
};
