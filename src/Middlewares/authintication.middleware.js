// //ANCHOR - authentication and authorization middleware => that use to check if user is logged in or not and what is the role of user
// import * as DBservice from "../DB/DB.Service.js";
// import { tokenModel } from "../DB/models/Token.model.js";
// import UserModel from "../DB/models/User.model.js";
// import { getSignature, verifyToken } from "../Utils/Secure/token.utils.js";

// export const tokenTypeEnum = {
//     access: "access",
//     refresh: "refresh"
// }

// const decodedToken = async ({ authorization, tokenType = tokenTypeEnum.access, next }) => {
//     console.log("📌 Authorization header:", authorization); // 🔍
//     const [bearer, token] = authorization.split(" ");
//     console.log("📌 Bearer:", bearer); // 🔍
//     console.log("📌 Token:", token?.substring(0, 20) + "..."); // 🔍
//     if (!bearer || !token) {
//         return next(new Error("Invalid Token", { cause: 400 }));
//     }
//     let signature = await getSignature({ signatureLevel: bearer });
//     if (!signature) {
//         return next(new Error("Invalid Token", { cause: 400 }));
//     }
//     const decoded = verifyToken({
//         token,
//         signature: tokenType === tokenTypeEnum.access ?
//             signature.accessSignature : signature.refreshSignature
//     });

//     console.log("📌 Decoded:", decoded); // 🔍

//     if (decoded.jti && (await DBservice.findOne({
//         model: tokenModel,
//         filter: { jti: decoded.jti }
//     }))
//     ) return next(new Error("Token Is Revoked", { cause: 401 }));

//     const user = await DBservice.findById({
//         model: UserModel,
//         id: decoded.id
//     });

//     if (!user) return next(new Error("User Not Found", { cause: 404 }));
//     if (user.changeCradentialsTime?.getTime() > decoded.iat * 1000) {
//         return next(new Error("Token Is Expired", { cause: 401 }));
//     }

//     return { user, decoded };

// }

// export const authentication = ({ tokenType = tokenTypeEnum.access }) => {
//     return async (req, res, next) => {
//         const { user, decoded } = await decodedToken({
//             next,
//             authorization: req.headers.authorization,
//             tokenType
//         }) || {};
//         req.user = user;
//         req.decoded = decoded;
//         // req.file= file;
//         return next();
//     }
// }

// export const authorization = ({ accessRole = [] }) => {
//     return async (req, res, next) => {
//         if (!accessRole.includes(req.user.role)) {
//             return next(new Error("Unauthorized", { cause: 401 }));
//         }
//         return next();
//     }
// }


//// ==============================================================
// Final Version
// ==============================================================
// src/Middlewares/authintication.middleware.js

// src/Middlewares/authentication.middleware.js

import * as DBservice from "../DB/DB.Service.js";
import { tokenModel } from "../DB/models/Token.model.js";
import UserModel from "../DB/models/User.model.js";
import { getSignature, verifyToken } from "../Utils/Secure/token.utils.js";

export const tokenTypeEnum = {
    access: "access",
    refresh: "refresh",
};


/* ============================================================
   ✔ INTERNAL FUNCTION — Decode & Validate Token
============================================================ */
const decodeToken = async ({ authorization, tokenType = tokenTypeEnum.access, next }) => {

    if (!authorization) {
        return next(new Error("Authorization header missing", { cause: 400 }));
    }

    const [bearer, token] = authorization.split(" ");

    if (!bearer || !token) {
        return next(new Error("Invalid Token Format", { cause: 400 }));
    }

    // Get signature based on user role (User / Admin / SuperAdmin)
    const signature = await getSignature({ signatureLevel: bearer });

    if (!signature) {
        return next(new Error("Invalid Token Signature", { cause: 400 }));
    }

    // Verify token
    let decoded;
    try {
        decoded = verifyToken({
            token,
            signature:
                tokenType === tokenTypeEnum.access
                    ? signature.accessSignature
                    : signature.refreshSignature,
        });
    } catch (err) {
        return next(new Error("Invalid or Expired Token", { cause: 401 }));
    }

    // Check if token revoked
    if (
        decoded.jti &&
        (await DBservice.findOne({
            model: tokenModel,
            filter: { jti: decoded.jti },
        }))
    ) {
        return next(new Error("Token Has Been Revoked", { cause: 401 }));
    }

    // Fetch user
    const user = await DBservice.findById({
        model: UserModel,
        id: decoded.id,
    });

    if (!user) {
        return next(new Error("User Not Found", { cause: 404 }));
    }

    // Check if user changed password after token creation
    if (
        user.changeCradentialsTime?.getTime() >
        decoded.iat * 1000
    ) {
        return next(new Error("Token Expired — Password Changed", { cause: 401 }));
    }

    return { user, decoded };
};


/* ============================================================
   ✔ AUTHENTICATION MIDDLEWARE
============================================================ */
export const authentication = ({ tokenType = tokenTypeEnum.access }) => {
    return async (req, res, next) => {
        const { user, decoded } =
            (await decodeToken({
                authorization: req.headers.authorization,
                tokenType,
                next,
            })) || {};

        req.user = user;
        req.decoded = decoded;

        return next();
    };
};


/* ============================================================
   ✔ AUTHORIZATION (Role Based Access)
============================================================ */
export const authorization = ({ accessRole = [] }) => {
    return async (req, res, next) => {
        if (!req.user) {
            return next(new Error("Authentication Required", { cause: 401 }));
        }

        if (!accessRole.includes(req.user.role)) {
            return next(new Error("Unauthorized — Insufficient Permissions", { cause: 403 }));
        }

        return next();
    };
};
