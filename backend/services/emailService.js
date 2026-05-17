// services/emailService.js — uses Nodemailer + Gmail, no domain required
import nodemailer from 'nodemailer';

const createTransporter = () => nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD, 
    },
});

export const sendOTPEmail = async (toEmail, otp) => {
    const transporter = createTransporter();

    await transporter.sendMail({
        from: `Convo App <${process.env.GMAIL_USER}>`,
        to: toEmail,
        subject: 'Your Convo verification code',
        html: `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;
                        background:#0f0f1a;color:white;border-radius:16px;overflow:hidden;">
                <div style="background:linear-gradient(135deg,#7c6fff,#4facfe);padding:28px 32px;">
                    <h1 style="margin:0;font-size:22px;font-weight:700;">Convo</h1>
                    <p style="margin:4px 0 0;opacity:0.85;font-size:13px;">Email verification</p>
                </div>
                <div style="padding:32px;">
                    <p style="margin:0 0 20px;font-size:15px;color:rgba(255,255,255,0.8);">
                        Here is your one-time verification code:
                    </p>
                    <div style="background:rgba(124,111,255,0.15);border:1px solid rgba(124,111,255,0.4);
                                border-radius:12px;padding:20px;text-align:center;margin-bottom:24px;">
                        <span style="font-size:36px;font-weight:700;letter-spacing:14px;
                                     color:white;font-family:monospace;">
                            ${otp}
                        </span>
                    </div>
                    <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.4);line-height:1.6;">
                        This code expires in <strong style="color:rgba(255,255,255,0.7);">10 minutes</strong>.<br>
                        If you did not request this, you can safely ignore this email.
                    </p>
                </div>
            </div>
        `,
    });
};