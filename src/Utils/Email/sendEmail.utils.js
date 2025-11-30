import nodemailer from "nodemailer";

export async function sendEmail({
    to = "",
    subject = "(RIOMax) ريو ماكس",
    text = "",
    html = "",
    cc = "",
    bcc = "",
    attachments = []
}) {
    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false, // true for 465, false for other ports
        pool: false, // Disable pooling for better reliability on unstable networks
        family: 4, // Force IPv4
        auth: {
            user: process.env.EMAIL,
            pass: process.env.APP_PASSWORD,
        },
        tls: {
            rejectUnauthorized: false
        },
        connectionTimeout: 20000, // 20 seconds
        greetingTimeout: 10000, // 10 seconds
        debug: true, // Enable debug output
        logger: true // Log to console
    });

    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
        try {
            attempt++;
            console.log(`📧 Attempt ${attempt}/${maxRetries} to send email to ${to}...`);

            const info = await transporter.sendMail({
                from: `"RIOMax 🛍️." <${process.env.EMAIL}>`,
                to,
                subject,
                text,
                html,
                cc,
                bcc,
                attachments
            });

            console.log("✅ Message sent successfully:", info.messageId);
            return info;
        } catch (error) {
            console.error(`❌ Attempt ${attempt} failed:`, error.message);

            if (attempt === maxRetries) {
                console.error("❌ All attempts failed. Giving up.");
                return false;
            }

            // Exponential backoff: 2s, 4s, 8s...
            const delay = Math.pow(2, attempt) * 1000;
            console.log(`⏳ Retrying in ${delay / 1000} seconds...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

export const emailSubject = {
    confirmEmail: "قم بتأكيد بريدك الإلكتروني",
    resetPassword: " إعادة تعيين كلمة المرور الخاصة بك ",
    welcome: "مرحبًا بك في RIOMax!",
}