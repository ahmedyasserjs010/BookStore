// src/Middlewares/parallelUpload.middleware.js
// ⚡ OPTIMIZED PARALLEL UPLOAD TO CLOUDINARY

import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { cloudinary } from "../Utils/Cloudinary/cloudinary.utils.js";

// Get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure temp directory exists
const tempDir = path.join(__dirname, "../../temp");
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

/* ============================================================
   ⚡ DISK STORAGE - Save files locally first
============================================================ */
const diskStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, tempDir);
    },
    filename: (req, file, cb) => {
        // Unique filename with timestamp
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
});

/* ============================================================
   ⚡ FILE FILTER - Validate file types
============================================================ */
const fileFilter = (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Invalid file type. Only JPEG, PNG, and WEBP are allowed."), false);
    }
};

/* ============================================================
   ⚡ MULTER INSTANCE - For disk storage
============================================================ */
export const uploadDisk = multer({
    storage: diskStorage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 10,
    },
    fileFilter,
});

/* ============================================================
   ⚡ DETERMINE CLOUDINARY FOLDER - Based on route
============================================================ */
const getCloudinaryFolder = (req) => {
    if (req.baseUrl?.includes("/slider")) {
        return "Ecommerce/Sliders";
    }
    if (req.baseUrl?.includes("/category")) {
        return "Ecommerce/Categories";
    }
    // Default: Products
    const categoryName = req.body.category || req.body.categoryName || "uncategorized";
    return `products/${String(categoryName).trim().toLowerCase()}`;
};

/* ============================================================
   ⚡ UPLOAD SINGLE FILE TO CLOUDINARY
============================================================ */
const uploadSingleToCloudinary = async (filePath, folder) => {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder,
            allowed_formats: ["jpg", "jpeg", "png", "webp"],
            transformation: [{ quality: "auto", fetch_format: "auto" }],
        });

        // Delete temp file after successful upload
        fs.unlink(filePath, (err) => {
            if (err) console.error("Error deleting temp file:", err);
        });

        return {
            secure_url: result.secure_url,
            public_id: result.public_id,
        };
    } catch (error) {
        // Delete temp file even on error
        fs.unlink(filePath, () => { });
        throw error;
    }
};

/* ============================================================
   ⚡ PARALLEL UPLOAD - Upload all files simultaneously
============================================================ */
export const uploadToCloudinaryParallel = async (req) => {
    if (!req.files || req.files.length === 0) {
        return [];
    }

    const folder = getCloudinaryFolder(req);

    // Upload ALL files in parallel using Promise.all
    const uploadPromises = req.files.map((file) =>
        uploadSingleToCloudinary(file.path, folder)
    );

    const results = await Promise.all(uploadPromises);
    return results;
};

/* ============================================================
   ⚡ CLEANUP TEMP FILES - In case of error
============================================================ */
export const cleanupTempFiles = (files) => {
    if (!files || files.length === 0) return;

    files.forEach((file) => {
        fs.unlink(file.path, (err) => {
            if (err) console.error("Error cleaning up temp file:", err);
        });
    });
};
