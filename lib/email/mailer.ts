import nodemailer from "nodemailer";

function getMailEnv() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? "465");
  const secure = process.env.SMTP_SECURE !== "false";
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const recipient = process.env.LEADS_EMAIL_TO;

  if (!host || !user || !password || !recipient || !Number.isInteger(port)) {
    throw new Error("SMTP environment variables are not configured.");
  }

  return { host, port, secure, user, password, recipient };
}

export type LeadEmailData = {
  variant: "contact" | "estimate";
  name: string;
  phoneOrEmail: string;
  messengers: string[];
  material?: string;
  layout?: string;
  size?: string;
  message?: string;
  attachment?: {
    filename: string;
    content: Buffer;
    contentType?: string;
  };
};

export async function sendLeadEmail(lead: LeadEmailData) {
  const { host, port, secure, user, password, recipient } = getMailEnv();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass: password },
  });

  const type = lead.variant === "estimate" ? "Розрахунок вартості" : "Зворотний зв’язок";
  const lines = [
    `Тип заявки: ${type}`,
    `Ім’я: ${lead.name}`,
    `Телефон або email: ${lead.phoneOrEmail}`,
    `Месенджери: ${lead.messengers.join(", ") || "не вказано"}`,
    lead.material ? `Матеріал: ${lead.material}` : "",
    lead.layout ? `Розташування: ${lead.layout}` : "",
    lead.size ? `Розмір: ${lead.size}` : "",
    lead.message ? `Повідомлення: ${lead.message}` : "",
    lead.attachment ? `Attachment: ${lead.attachment.filename}` : "",
  ].filter(Boolean);

  await transporter.sendMail({
    from: user,
    to: recipient,
    subject: `Нова заявка ViraMebel — ${type}`,
    text: lines.join("\n"),
    attachments: lead.attachment ? [lead.attachment] : undefined,
  });
}
