// // src/DB/models/Category.model.js

// import mongoose from "mongoose";

// const CategorySchema = new mongoose.Schema(
//     {
//         name: {
//             type: String,
//             required: true,
//             unique: true,       // ماينفعش نفس الاسم يتكرر
//             trim: true,
//             lowercase: true,    // نخزن الاسم lowercase عشان البحث يبقى ثابت
//         },
//         image: {
//             secure_url: String,
//             public_id: String,
//         },
//     },
//     { timestamps: true }
// );

// // أسرع بحث بالاسم
// CategorySchema.index({ name: 1 });

// // virtual field to populate subcategories for this category
// CategorySchema.virtual("subCategories", {
//     ref: "SubCategory",
//     localField: "_id",
//     foreignField: "category",
// });

// // لازم نسمح للـ virtuals إنها تظهر في JSON و Object
// CategorySchema.set("toObject", { virtuals: true });
// CategorySchema.set("toJSON", { virtuals: true });


// export default mongoose.model("Category", CategorySchema);


// src/DB/models/Category.model.js

import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },

        // صورة واحدة فقط
        image: {
            secure_url: {
                type: String,
                default: null,
            },
            public_id: {
                type: String,
                default: null,
            },
        },
    },
    { timestamps: true }
);

/* ============================================================
   ⚡ INDEXES — Fast Queries
============================================================ */
CategorySchema.index({ name: 1 });
CategorySchema.index({ createdAt: -1 });

/* ============================================================
   ⚡ VIRTUAL POPULATION — subCategories
============================================================ */
CategorySchema.virtual("subCategories", {
    ref: "SubCategory",
    localField: "_id",
    foreignField: "category",
    justOne: false,
});

/* ============================================================
   ⚡ ENABLE virtual fields in JSON & Object
============================================================ */
CategorySchema.set("toObject", { virtuals: true });
CategorySchema.set("toJSON", { virtuals: true });

export default mongoose.model("Category", CategorySchema);
