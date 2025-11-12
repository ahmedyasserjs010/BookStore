import nodemailer from "nodemailer";

export async function sendEmail({
    to = "",
    subject = "ReadVerse Application",
    text = "",
    html = "",
    cc="",
    bcc="",
    attachments=[]
}) {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL,
            pass: process.env.APP_PASSWORD,
        },
    });

    const info = await transporter.sendMail({
        from: `"Read Verse 📚." <${process.env.EMAIL}>`,
        to,
        subject,
        text,
        html,
        cc,
        bcc,
        attachments
    });

    console.log("Message sent:", info.messageId);
}

export const emailSubject = {
    confirmEmail: "Confirm Your Email",
    resetPassword: " Reset Your Password ",
    welcome: "Welcome to Read Verse"
}