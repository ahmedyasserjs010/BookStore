// src/Modules/QuestionsAnswers/QuestionsAnswers.controller.js

import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as QAService from "./QuestionsAnswers.service.js";
import * as QAValidations from "./QuestionsAnswers.validation.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

// مسار لإضافة سؤال وإجابة جديدة
controller.post(
    "/createQA",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(QAValidations.createQAValidation),
    QAService.createQA
);

// مسار لعرض جميع الأسئلة والأجوبة (متاح للجميع)
controller.get(
    "/getAllQA",
    QAService.getAllQA
);

// مسار لعرض سؤال وإجابته بواسطة الـ ID
controller.get(
    "/getQA/:id",
    QAService.getQAById
);

// مسار لتحديث سؤال وإجابته
controller.put(
    "/updateQA/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    validation(QAValidations.updateQAValidation), // ✨ تم التعديل لاستخدام updateQAValidation
    QAService.updateQA
);
// مسار لحذف سؤال وإجابته
controller.delete(
    "/deleteQA/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    QAService.deleteQA
);


export default controller;