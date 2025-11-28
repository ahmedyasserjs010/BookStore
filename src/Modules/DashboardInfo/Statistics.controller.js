import { Router } from "express";
import { authentication, authorization } from "../../Middlewares/authintication.middleware.js";
import { tokenTypeEnum } from "../../Middlewares/authintication.middleware.js";
// import * as StatisticsService from "./Statistics.service.js";
import * as StatisticsService from "./StatisticsNum.service.js";
import { endpoints } from "../User/User.authentication.js";

const controller = Router();

/* ============================================================
    📊 GET COMPREHENSIVE STATISTICS (Admin Only)
    Returns: Total counts + detailed breakdown by category/subcategory
============================================================ */
controller.get(
    "/getStatistics",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    StatisticsService.getStatistics
);

/* ============================================================
    📊 GET SIMPLE STATISTICS (Admin Only)
    Returns: Only total counts (faster)
============================================================ */
controller.get(
    "/getSimpleStatistics",
    authentication({ tokenType: tokenTypeEnum.access }),
    authorization({ accessRole: endpoints.onlyByAdminAndSuperAdmin }),
    StatisticsService.getSimpleStatistics
);

export default controller;