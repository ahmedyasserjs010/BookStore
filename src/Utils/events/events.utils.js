import { EventEmitter } from "events";
import { emailSubject, sendEmail } from "../Email/sendEmail.utils.js";
import { template } from "../Email/generateHtml.utils.js";

export const emailEvent = new EventEmitter();

emailEvent.on('confirmEmail', async (data) => {
    await sendEmail({
        to: data.to,
        subject: emailSubject.confirmEmail,
        html: template(data.otp, data.name),
    });
})

emailEvent.on('forgotPassword',async (data)=>{
        await sendEmail({
        to: data.to,
        subject: emailSubject.resetPassword,
        html: template(data.otp, data.firstName, emailSubject.resetPassword),
    })
})