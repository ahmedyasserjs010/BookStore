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
    // نجيب الـ category name الحقيقي من body
    const categoryName =
      req.body.category ||
      req.body.categoryName ||
      req.body.categoryId ||
      "uncategorized";

    // تنظيف الاسم (ضمان consistency)
    const cleanName = String(categoryName).trim().toLowerCase();

    return {
      folder: `products/${cleanName}`,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [
        { quality: "auto", fetch_format: "auto" } // أسرع + حجم أقل
      ],
    };
  },
});

/* ============================================================
   ⚡ MULTER CONFIG — يدعم array("images", 10)
============================================================ */

export const uploadCloud = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB لكل صورة (ممتاز للأداء)
    files: 10, // الحد الأقصى
  },
});
