// src/Modules/QuestionsAnswers/QuestionsAnswers.service.js

import QA from "../../DB/models/QuestionsAnswers.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findById, findByIdAndDelete } from "../../DB/DB.Service.js";

// --------------------
// CREATE Question/Answer (QA)
// --------------------
export const createQA = async (req, res, next) => {
    const { question, answer } = req.body;

    // التأكد من أن السؤال غير مكرر
    const exists = await QA.findOne({ question: question.trim() });
    if (exists) return next(new Error("Question already exists", { cause: 409 }));

    const newQA = await QA.create({
        question: question.trim(),
        answer: answer.trim()
    });

    return successResponse({
        res,
        statusCode: 201,
        message: "Question and Answer created successfully",
        data: newQA
    });
};

// --------------------
// GET ALL Questions/Answers (QA)
// --------------------
export const getAllQA = async (req, res) => {
    const questionsAnswers = await QA.find().lean();

    return successResponse({
        res,
        statusCode: 200,
        message: "Questions and Answers fetched successfully",
        data: questionsAnswers
    });
};

// --------------------
// GET QA BY ID
// --------------------
export const getQAById = async (req, res, next) => {
    const { id } = req.params;

    const qa = await findById({ model: QA, id });
    if (!qa) return next(new Error("Question and Answer not found", { cause: 404 }));

    return successResponse({
        res,
        statusCode: 200,
        message: "Question and Answer fetched successfully",
        data: qa
    });
};

// --------------------
// UPDATE QA ✨ الكود المحدث
// --------------------
export const updateQA = async (req, res, next) => {
    const { id } = req.params;
    const { question, answer } = req.body;

    const qa = await findById({ model: QA, id });
    if (!qa) return next(new Error("Question and Answer not found", { cause: 404 }));

    // ✨ هذا الشرط يسمح بتحديث السؤال فقط (إذا كان موجوداً في الـ body)
    if (question) { 
        // التأكد من أن السؤال الجديد غير مكرر مع سؤال آخر غير الحالي
        const exists = await QA.findOne({
            question: question.trim(),
            _id: { $ne: id }
        });
        if (exists) return next(new Error("Question already exists", { cause: 409 }));
        qa.question = question.trim();
    }

    // ✨ هذا الشرط يسمح بتحديث الإجابة فقط (إذا كانت موجودة في الـ body)
    if (answer) { 
        qa.answer = answer.trim();
    }

    await qa.save();

    return successResponse({
        res,
        statusCode: 200,
        message: "Question and Answer updated successfully",
        data: qa
    });
};

// --------------------
// DELETE QA
// --------------------
export const deleteQA = async (req, res, next) => {
    const { id } = req.params;

    const result = await findByIdAndDelete({ model: QA, id });

    if (!result) return next(new Error("Question and Answer not found", { cause: 404 }));

    return successResponse({
        res,
        statusCode: 200,
        message: "Question and Answer deleted successfully"
    });
};