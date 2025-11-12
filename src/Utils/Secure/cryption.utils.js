import cryptoJs from "crypto-js";

export const encrypt = (plainText) => {
    return cryptoJs.AES.encrypt(plainText, process.env.ENCRYPTION_KEY).toString(); // ENCRYPTION_KEY => it refer to salt key
}

export const decrypt = (encryptedText) => {
    return cryptoJs.AES.decrypt(encryptedText, process.env.ENCRYPTION_KEY).toString(cryptoJs.enc.Utf8);
}

