// src/DB/models/StoreDescription.model.js

import mongoose from "mongoose";

const StoreDescriptionSchema = new mongoose.Schema(
    {
        // حقل واحد لتخزين النص الطويل الخاص بالوصف
        descriptionText: {
            type: String,
            required: true,
            // لا نحتاج unique: true لأننا سنحرص على وجود إدخال واحد فقط عبر الـ Service/Controller
            trim: true,
        },
    },
    { timestamps: true } // لتسجيل وقت الإنشاء والتحديث
);

// فهرسة نصية للبحث (اختياري لكن جيد)
StoreDescriptionSchema.index({ descriptionText: "text" });

export default mongoose.model("StoreDescription", StoreDescriptionSchema);