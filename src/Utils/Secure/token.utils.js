import jwt from "jsonwebtoken";
import { roleEnum } from "../../DB/models/User.model.js";
import { nanoid } from "nanoid";
export const signatureEnum = { //NOTE - this is the key that you write before token
    admin: "admin",
    user: "user",
    superAdmin: "superAdmin"
}

export const logoutEnum = {
    logoutFromAllDevices: "logoutFromAllDevices",
    logout: "logout",
    stayLoggedIn: "stayLoggedIn"
}

export const signToken = ({
    payload = {},
    signature,
    options = {
        issuer: "BookStore",
        expiresIn: "1d",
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
            console.log("Invalid signatureLevel");
            break;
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
    //ANCHOR -  this is work by three things => (⁡⁣⁣⁢payload⁡, ⁡⁣⁢⁣signature⁡, ⁡⁢⁣⁣options⁡)
    const accessToken = signToken({
        payload: { id: user._id },
        signature: signature.accessSignature,
        options: { subject: "Authentication", expiresIn: "1d", jwtid }
    });

    const refreshToken = signToken({ //ANCHOR - refresh token it work to generate new access token if old access token expire
        payload: { id: user._id },
        signature: signature.refreshSignature,
        options: { subject: "Authentication", expiresIn: "7d", jwtid }
    });

    return { accessToken, refreshToken, 
        // jwtid 
    };
}