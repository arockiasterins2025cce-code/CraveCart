import nodemailer from "nodemailer";

export function isEmailDeliveryConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendPasswordResetEmail(email, token) {
  if (!isEmailDeliveryConfigured()) {
    const error = new Error("Password reset email is not configured on this server.");
    error.status = 503;
    throw error;
  }

  const port = Number(process.env.SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid port number.");
  }

  const frontendUrl = new URL(process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || "http://localhost:5173");
  if (!["http:", "https:"].includes(frontendUrl.protocol)) {
    throw new Error("CLIENT_URL must use HTTP or HTTPS.");
  }
  const resetUrl = new URL("/reset-password", frontendUrl);
  resetUrl.searchParams.set("token", token);
  const link = resetUrl.toString();
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: "Reset your CraveCart password",
    text: `Use this link to reset your CraveCart password. It expires in 30 minutes:\n\n${link}\n\nIf you did not request a reset, you can ignore this email.`,
    html: `<p>Use this link to reset your CraveCart password. It expires in 30 minutes.</p><p><a href="${link}">Reset your password</a></p><p>If you did not request a reset, you can ignore this email.</p>`
  });
}
