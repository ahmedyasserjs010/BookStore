// src/Middlewares/uploadCloud.middleware.js

import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { cloudinary } from "../Utils/Cloudinary/cloudinary.utils.js";

/* ============================================================
   ⚡ OPTIMIZED DYNAMIC FOLDER + ZERO DELAY
============================================================ */

const storage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    console.log('📁 Upload params called for:', req.baseUrl);
    console.log('📄 File:', file.originalname);
    console.log('📨 Content-Type:', req.headers['content-type']);

    // Check if this is a slider upload
    if (req.baseUrl && req.baseUrl.includes('/slider')) {
      console.log('✅ Detected slider upload');
      return {
        folder: "Ecommerce/Sliders",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [
          { quality: "auto", fetch_format: "auto" }
        ],
      };
    }

    // Check if this is a category upload
    if (req.baseUrl && req.baseUrl.includes('/category')) {
      console.log('✅ Detected category upload');
      return {
        folder: "Ecommerce/categories",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [
          { quality: "auto", fetch_format: "auto" }
        ],
      };
    }

    // Default: Product upload
    console.log('✅ Detected product upload');
    const categoryName =
      req.body.category ||
      req.body.categoryName ||
      req.body.categoryId ||
      "uncategorized";

    const cleanName = String(categoryName).trim().toLowerCase();

    return {
      folder: `products/${cleanName}`,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [
        { quality: "auto", fetch_format: "auto" }
      ],
    };
  },
});

/* ============================================================
   ⚡ MULTER CONFIG
============================================================ */

export const uploadCloud = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 10,
  },
  fileFilter: (req, file, cb) => {
    console.log('🔍 File filter called for:', file.originalname);
    console.log('🔍 File mimetype:', file.mimetype);

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (allowedTypes.includes(file.mimetype)) {
      console.log('✅ File type accepted');
      cb(null, true);
    } else {
      console.log('❌ File type rejected');
      cb(new Error('Invalid file type. Only JPEG, PNG, and WEBP are allowed.'), false);
    }
  }
});
