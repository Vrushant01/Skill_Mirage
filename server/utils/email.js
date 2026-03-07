const nodemailer = require("nodemailer");

let cachedTransporter = null;

class EmailConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "EmailConfigError";
  }
}

class EmailSendError extends Error {
  constructor(message) {
    super(message);
    this.name = "EmailSendError";
  }
}

const createEmailTransporter = () => {
  const {
    EMAIL_USER,
    EMAIL_PASS,
    EMAIL_FROM,
    EMAIL_SERVICE,
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_SECURE,
  } = process.env;

  if (!EMAIL_USER || !EMAIL_PASS) {
    throw new EmailConfigError("Email service not configured. Set EMAIL_USER and EMAIL_PASS.");
  }

  // If host/port are provided, use SMTP transport; otherwise, default to service transport.
  if (EMAIL_HOST) {
    const port = EMAIL_PORT ? Number(EMAIL_PORT) : 587;
    const secure = EMAIL_SECURE ? EMAIL_SECURE === "true" : port === 465;
    return nodemailer.createTransport({
      host: EMAIL_HOST,
      port,
      secure,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    });
  }

  return nodemailer.createTransport({
    service: EMAIL_SERVICE || "gmail",
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
};

const getTransporter = () => {
  if (!cachedTransporter) cachedTransporter = createEmailTransporter();
  return cachedTransporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
  const { EMAIL_USER, EMAIL_FROM } = process.env;
  const transporter = getTransporter();

  try {
    await transporter.sendMail({
      from: EMAIL_FROM || EMAIL_USER,
      to,
      subject,
      text,
      ...(html ? { html } : {}),
    });
  } catch (err) {
    throw new EmailSendError(err?.message || "Failed to send email");
  }
};

module.exports = {
  sendEmail,
  EmailConfigError,
  EmailSendError,
};

