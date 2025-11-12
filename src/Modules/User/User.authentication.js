//ANCHOR - User.authentication.js => تحديد الصلاحيات لكل endpoint

import { roleEnum } from "../../DB/models/User.model.js";


export const endpoints = {
    //ANCHOR - roles allowed to access each endpoint

    onlyByAdmin: [roleEnum.admin],
    everyOne: [roleEnum.admin, roleEnum.user, roleEnum.superAdmin],
    onlyBySuperAdmin: [roleEnum.superAdmin],
    onlyByAdminAndSuperAdmin: [roleEnum.admin, roleEnum.superAdmin]
}