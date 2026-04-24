import nodemailer from "nodemailer";

export const expiresAt = () => new Date(Date.now() + 5 * 60 * 1000);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

export async function sendVerificationEmail(email, token) {
  const verificationUrl = `${
    process.env.APP_URL || "http://localhost:3000"
  }/api/auth/verify/${token}`;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verify Your Email - Saraha App",
    html: `
      <div style="direction: ltr; text-align: left; font-family: sans-serif;">
        <h2>Welcome to Saraha App!</h2>
        <p>Please click the button below to verify your email address and activate your account:</p>
        <a href="${verificationUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a>
        <p>Alternatively, you can copy and paste this link into your browser:</p>
        <p>${verificationUrl}</p>
        <p>This link will expire in 5 minutes.</p>
        <p>If you did not register for an account, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Email send error:", error);
    throw error;
  }
}

export async function sendOtpEmail(email, otpCode) {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Your OTP Code - Saraha App",
    html: `
      <div style="direction: ltr; text-align: left; font-family: sans-serif;">
        <h2>Verification Code</h2>
        <p>Here is your OTP code. It will expire in 5 minutes.</p>
        <div style="background: #f4f4f4; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="margin: 0; font-size: 32px; letter-spacing: 5px; color: #333;">${otpCode}</h1>
        </div>
        <p>If you didn't request this code, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("OTP send error:", error);
    throw error;
  }
}
