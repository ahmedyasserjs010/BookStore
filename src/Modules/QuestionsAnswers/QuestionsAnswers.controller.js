// src/Modules/QuestionsAnswers/QuestionsAnswers.controller.js

import { Router } from "express";
import { authentication, authorization, tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as QAService from "./QuestionsAnswers.service.js";
import * as QAValidations from "./QuestionsAnswers.validation.js";
import { endpoints } from "../User/User.authentication.js";
import { canEdit, canDelete } from "../../Middlewares/checkPermission.middleware.js";

const controller = Router();

// Protected: Create Q&A - requires 'footer.edit' permission
controller.post(
    "/createQA",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(QAValidations.createQAValidation),
    QAService.createQA
);

// Public: Get all Q&A
controller.get(
    "/getAllQA",
    QAService.getAllQA
);

// Public: Get Q&A by ID
controller.get(
    "/getQA/:id",
    QAService.getQAById
);

// Protected: Update Q&A - requires 'footer.edit' permission
controller.put(
    "/updateQA/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    validation(QAValidations.updateQAValidation),
    QAService.updateQA
);

// Protected: Delete Q&A - requires 'footer.edit' permission (using delete as edit for footer)
controller.delete(
    "/deleteQA/:id",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    canEdit('footer'),
    QAService.deleteQA
);


export default controller;