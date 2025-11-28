//ANCHOR - Token.model.js
import mongoose, { Schema } from "mongoose";

const tokenSchema = new Schema(
    {
        jti: {
            type: String,
            required: true,
            unique: true
        },
        // 1. تغيير الحقل ليكون تاريخاً بدلاً من رقم
        expireAt: {
            type: Date,
            required: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        }
    },
    {
        timestamps: true
    }
);

//ANCHOR - Index to auto-delete expired tokens
tokenSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

export const tokenModel =
    mongoose.models.Token ||
    mongoose.model('Token', tokenSchema);