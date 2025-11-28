// import mongoose from "mongoose";

// export const discountModeEnum = {
//     HighestDiscountWins: "HighestDiscountWins", // this mean that the biggest discount will be applied on all products in the system
//     ClosestDiscountWins: "ClosestDiscountWins", // this mean that the closest discount to the product will be applied , for example subCategory discount is closer than category discount , category is closer than allProducts discount
//     // MixedMode: "MixedMode" // this means that the system will first check for discounts then among those it will apply the highest one
// }

// const DiscountSettingsSchema = new mongoose.Schema(
//     {
//         priorityMode: {
//             type: String,
//             enum: Object.values(discountModeEnum),
//             default: discountModeEnum.ClosestDiscountWins, // ⭐ الافتراضي
//             required: true
//         }
//     },
//     { timestamps: true }
// );

// // ❗ مهم جداً: نضمن وجود settings واحدة فقط
// DiscountSettingsSchema.statics.getSettings = async function () {
//     let settings = await this.findOne();
//     if (!settings) {
//         settings = await this.create({});
//     }
//     return settings;
// };

// export default mongoose.model("DiscountSettings", DiscountSettingsSchema);


// ============================================================
// Final Version
// ============================================================
// src/DB/models/DiscountSettings.model.js
import mongoose from "mongoose";

export const discountModeEnum = {
    HighestDiscountWins: "HighestDiscountWins", // Biggest discount applied regardless of hierarchy
    ClosestDiscountWins: "ClosestDiscountWins", // Hierarchy respected: Product > SubCategory > Category > All
};

const DiscountSettingsSchema = new mongoose.Schema(
    {
        priorityMode: {
            type: String,
            enum: Object.values(discountModeEnum),
            default: discountModeEnum.ClosestDiscountWins,
            required: true
        }
    },
    { timestamps: true }
);

// ✅ تحسين: استخدام findOneAndUpdate مع upsert لمنع تكرار الوثائق (Race Condition Proof)
DiscountSettingsSchema.statics.getSettings = async function () {
    const settings = await this.findOneAndUpdate(
        {}, 
        {}, 
        { sort: { createdAt: 1 }, new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return settings;
};

export default mongoose.model("DiscountSettings", DiscountSettingsSchema);
