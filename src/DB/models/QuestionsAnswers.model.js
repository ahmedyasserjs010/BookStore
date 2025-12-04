// src/DB/models/QuestionsAnswers.model.js
import mongoose from "mongoose";

const QuestionsAnswersSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true,
            unique: true,       // للتأكد من عدم تكرار نفس السؤال بالضبط
            trim: true,
        },
        answer: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true }
);

// فهرسة سريعة بالسؤال
QuestionsAnswersSchema.index({ question: 1 });

// فهرسة نصية للبحث الحر داخل السؤال والإجابة
QuestionsAnswersSchema.index({ question: "text", answer: "text" });

export default mongoose.model("QuestionsAnswers", QuestionsAnswersSchema);
