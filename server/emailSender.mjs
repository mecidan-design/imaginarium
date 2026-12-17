export function readEmailConfig(env = process.env) {
  return {
    host: env.SMTP_HOST || "",
    port: Number(env.SMTP_PORT || 587),
    secure: String(env.SMTP_SECURE || "").toLowerCase() === "true" || Number(env.SMTP_PORT) === 465,
    user: env.SMTP_USER || "",
    pass: env.SMTP_PASS || "",
    from: env.SMTP_FROM || env.SMTP_USER || "",
  };
}

export function isEmailConfigured(config = readEmailConfig()) {
  return Boolean(config.host && config.port && config.user && config.pass && config.from);
}

export async function sendDocxEmail({ teacherEmail, docxBuffer, filename, subject, text, config = readEmailConfig() }) {
  if (!teacherEmail) {
    return {
      emailStatus: "skipped",
      message: "DOCX was generated, but no teacher email address was saved.",
    };
  }

  if (!isEmailConfigured(config)) {
    return {
      emailStatus: "skipped",
      message: "DOCX was generated, but SMTP email settings are not configured.",
    };
  }

  let nodemailer;
  try {
    nodemailer = await import("nodemailer");
  } catch {
    return {
      emailStatus: "failed",
      message: "SMTP settings exist, but nodemailer is not installed. Run npm install first.",
    };
  }

  const transporter = nodemailer.default.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  await transporter.sendMail({
    from: config.from,
    to: teacherEmail,
    subject,
    text,
    attachments: [
      {
        filename,
        content: docxBuffer,
        contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
    ],
  });

  return {
    emailStatus: "sent",
    message: "Story saved locally and DOCX emailed to the teacher.",
  };
}
