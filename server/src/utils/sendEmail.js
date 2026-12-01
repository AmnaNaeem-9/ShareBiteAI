
const nodemailer = require("nodemailer");

const sendEmail = async ({ to, subject, text, html }) => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: Number(process.env.SMTP_PORT) === 465,

        auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD,
        },
    });

    await transporter.sendMail({
        from: `"ShareBite AI" <${process.env.SMTP_EMAIL}>`,
        to,
        subject,
        text,
        html,
    });
};

module.exports = sendEmail;
