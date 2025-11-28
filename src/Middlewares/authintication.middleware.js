//ANCHOR - src/Middlewares/authintication.middleware.js

import * as DBservice from "../DB/DB.Service.js";
import { tokenModel } from "../DB/models/Token.model.js";
import UserModel, { roleEnum } from "../DB/models/User.model.js";
import { getSignature, signatureEnum, verifyToken } from "../Utils/Secure/token.utils.js";
import jwt from "jsonwebtoken"; 


export const tokenTypeEnum = {
    access: "access",
    refresh: "refresh",
};

const decodeToken = async ({ authorization, tokenType = tokenTypeEnum.access, next }) => {
    try {
        if (!authorization) {
            return next(new Error("Authorization header missing", { cause: 400 }));
        }

        // Split authorization header safely
        const parts = authorization.trim().split(" ").filter(Boolean);
        if (parts.length !== 2) {
            return next(new Error("Invalid Token Format", { cause: 400 }));
        }

        const [bearer, token] = parts;

        if (bearer.toLowerCase() !== "bearer") {
            return next(new Error("Invalid Authorization Scheme", { cause: 400 }));
        }

        // Decode token first without verification to read the role
        let decodedPayload;
        try {
            decodedPayload = jwt.decode(token); // decode without signature verification
        } catch (err) {
            return next(new Error("Invalid Token", { cause: 401 }));
        }

        if (!decodedPayload || !decodedPayload.role) {
            return next(new Error("Invalid Token Payload", { cause: 401 }));
        }

        // Get the correct signature based on the role in the token
        let signature;
        switch (decodedPayload.role) {
            case roleEnum.superAdmin:
                signature = await getSignature({ signatureLevel: signatureEnum.superAdmin });
                break;
            case roleEnum.admin:
                signature = await getSignature({ signatureLevel: signatureEnum.admin });
                break;
            default:
                signature = await getSignature({ signatureLevel: signatureEnum.user });
        }

        if (!signature) {
            return next(new Error("Token signature not found", { cause: 500 }));
        }

        // Verify token properly
        let decoded;
        try {
            decoded = verifyToken({
                token,
                signature: tokenType === tokenTypeEnum.access
                    ? signature.accessSignature
                    : signature.refreshSignature,
            });
        } catch (err) {
            return next(new Error("Invalid or Expired Token", { cause: 401 }));
        }

        // Check if token has been revoked
        if (decoded.jti) {
            const revoked = await DBservice.findOne({
                model: tokenModel,
                filter: { jti: decoded.jti },
            });
            if (revoked) {
                return next(new Error("Token Has Been Revoked", { cause: 401 }));
            }
        }

        // Fetch user
        const user = await DBservice.findById({
            model: UserModel,
            id: decoded.id,
        });
        if (!user) {
            return next(new Error("User Not Found", { cause: 404 }));
        }

        // Check if password changed after token creation
        if (user.changeCradentialsTime?.getTime() > decoded.iat * 1000) {
            return next(new Error("Token Expired — Password Changed", { cause: 401 }));
        }

        return { user, decoded };

    } catch (error) {
        return next(new Error(error.message || "Token decoding failed", { cause: 500 }));
    }
};


/* ============================================================
   ✔ AUTHENTICATION MIDDLEWARE
============================================================ */
// export const authentication = ({ tokenType = tokenTypeEnum.access }) => {
    export const authentication = ({ tokenType = "access" } = {}) => {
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






