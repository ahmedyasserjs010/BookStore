// checkPermission.middleware.js
// Middleware للتحقق من صلاحيات محددة للمستخدمين

/**
 * التحقق من صلاحية معينة لقسم محدد
 * @param {string} section - القسم (slider, products, categories, discounts, users, footer)
 * @param {string} action - الإجراء (view, add, edit, delete, promote, demote)
 * @returns Middleware function
 */
export const checkPermission = (section, action) => {
    return async (req, res, next) => {
        // SuperAdmin دائماً له صلاحيات كاملة
        if (req.user.role === 'superAdmin') {
            return next();
        }

        // التحقق من أن المستخدم admin والصلاحية موجودة
        if (req.user.role !== 'admin') {
            return next(new Error('ليس لديك صلاحية لهذا الإجراء', { cause: 403 }));
        }

        // التحقق من الصلاحية المحددة
        const hasPermission = req.user.permissions?.[section]?.[action];

        if (!hasPermission) {
            return next(new Error(`ليس لديك صلاحية ${action} في قسم ${section}`, { cause: 403 }));
        }

        return next();
    };
};

/**
 * التحقق من صلاحية العرض لقسم محدد
 * @param {string} section - القسم
 */
export const canView = (section) => checkPermission(section, 'view');

/**
 * التحقق من صلاحية الإضافة لقسم محدد
 * @param {string} section - القسم
 */
export const canAdd = (section) => checkPermission(section, 'add');

/**
 * التحقق من صلاحية التعديل لقسم محدد
 * @param {string} section - القسم
 */
export const canEdit = (section) => checkPermission(section, 'edit');

/**
 * التحقق من صلاحية الحذف لقسم محدد
 * @param {string} section - القسم
 */
export const canDelete = (section) => checkPermission(section, 'delete');
