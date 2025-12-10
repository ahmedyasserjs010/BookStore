import jwt from "jsonwebtoken";
import { roleEnum } from "../../DB/models/User.model.js";
import { nanoid } from "nanoid";
export const signatureEnum = { //NOTE - this is the key that you write before token
    admin: "admin",
    user: "user",
    superAdmin: "superAdmin"
}

export const logoutEnum = {
    logoutFromAllDevices: "logoutFromAllDevices", // NOTE - this is to logout from all devices
    logout: "logout", // NOTE - this is to logout from current device
    stayLoggedIn: "stayLoggedIn" // NOTE - this is to stay logged in
}

export const signToken = ({
    payload = {},
    signature,
    options = {
        issuer: process.env.JWT_ISSUER,
        expiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRY,
    }
}) => {
    return jwt.sign(payload, signature, options);
}

export const verifyToken = ({ token = "", signature }) => {
    return jwt.verify(token, signature);
}

export const getSignature = async ({ signatureLevel = signatureEnum.user }) => {
    let signature = { accessSignature: undefined, refreshSignature: undefined };

    switch (signatureLevel) {
        case signatureEnum.admin:
            signature.accessSignature = process.env.ACCESS_JWT_SIGNATURE_ADMIN;
            signature.refreshSignature = process.env.REFRESH_JWT_SIGNATURE_ADMIN;
            break;
        case signatureEnum.user:
            signature.accessSignature = process.env.ACCESS_JWT_SIGNATURE_USER;
            signature.refreshSignature = process.env.REFRESH_JWT_SIGNATURE_USER;
            break;
        case signatureEnum.superAdmin:
            signature.accessSignature = process.env.ACCESS_JWT_SIGNATURE_SUPER_ADMIN;
            signature.refreshSignature = process.env.REFRESH_JWT_SIGNATURE_SUPER_ADMIN;
            break;
        default:
            throw new Error("Invalid signature level"); // ✅ رمي error بدلاً من console.log
    }

    // ✅ التحقق من أن الـ signatures موجودة في .env
    if (!signature.accessSignature || !signature.refreshSignature) {
        throw new Error("JWT signatures not found in environment variables");
    }

    return signature;
}


export const getNewTokenCradentials = async (user) => {

    // ✅ حدد التوقيع المناسب بناءً على الدور
    let signature;
    switch (user.role) {
        case roleEnum.superAdmin:
            signature = await getSignature({ signatureLevel: signatureEnum.superAdmin });
            break;

        case roleEnum.admin:
            signature = await getSignature({ signatureLevel: signatureEnum.admin });
            break;

        default:
            signature = await getSignature({ signatureLevel: signatureEnum.user });
            break;
    }

    //ANCHOR - Generate jti
    const jwtid = nanoid();

    // Prepare payload with permissions for admin users
    const payload = {
        id: user._id,
        role: user.role,
        name: user.name,
        ...(user.role === roleEnum.admin && user.permissions ? { permissions: user.permissions } : {}),
        ...(user.jobTitle ? { jobTitle: user.jobTitle } : {})
    };

    //ANCHOR -  this is work by three things => (⁡⁣⁣⁢payload⁡, ⁡⁣⁢⁣signature⁡, ⁡⁢⁣⁣options⁡)
    const accessToken = signToken({
        payload,
        signature: signature.accessSignature,
        options: { subject: "Authentication", expiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRY, jwtid }
    });

    const refreshToken = signToken({ //ANCHOR - refresh token it work to generate new access token if old access token expire
        payload,
        signature: signature.refreshSignature,
        options: { subject: "Authentication", expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRY, jwtid }
    });

    return {
        accessToken, refreshToken,
        // jwtid 
    };
}