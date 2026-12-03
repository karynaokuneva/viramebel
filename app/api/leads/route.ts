import { NextResponse } from "next/server";

import { sendLeadEmail } from "@/lib/email/mailer";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ATTACHMENTS_BUCKET = "lead-attachments";
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseMessengers(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function safeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
}

export async function POST(request: Request) {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Некоректний формат даних." },
      { status: 400 },
    );
  }

  const name = text(formData.get("name"));
  const phoneOrEmail = text(formData.get("phoneOrEmail"));
  const variant = formData.get("variant") === "estimate" ? "estimate" : "contact";
  const size = text(formData.get("size"));
  const messengerValues = parseMessengers(text(formData.get("messengers")));
  const material = text(formData.get("material"));
  const layout = text(formData.get("layout"));
  const message = text(formData.get("message"));
  const fileValue = formData.get("file");
  const file = fileValue instanceof File && fileValue.size > 0 ? fileValue : null;

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Вкажіть ім’я." },
      { status: 400 },
    );
  }

  if (phoneOrEmail.length < 5) {
    return NextResponse.json(
      { error: "Вкажіть номер телефону або email." },
      { status: 400 },
    );
  }

  if (variant === "estimate" && !size) {
    return NextResponse.json(
      { error: "Вкажіть орієнтовні розміри." },
      { status: 400 },
    );
  }

  try {
    const supabase = createSupabaseServerClient();
    let attachmentPath: string | null = null;
    let attachmentContent: Buffer | undefined;

    if (file) {
      if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: "Дозволені лише PDF, JPG, PNG або WEBP файли." },
          { status: 400 },
        );
      }

      if (file.size > MAX_ATTACHMENT_SIZE) {
        return NextResponse.json(
          { error: "Розмір файлу не може перевищувати 10 МБ." },
          { status: 400 },
        );
      }

      attachmentContent = Buffer.from(await file.arrayBuffer());
      attachmentPath = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeFileName(file.name)}`;

      const { error: uploadError } = await supabase.storage
        .from(ATTACHMENTS_BUCKET)
        .upload(attachmentPath, attachmentContent, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        console.error("Supabase attachment upload failed:", uploadError);
        return NextResponse.json(
          { error: "Не вдалося завантажити файл." },
          { status: 500 },
        );
      }
    }

    const { error } = await supabase.from("leads").insert({
      name,
      phone_or_email: phoneOrEmail,
      messengers: messengerValues,
      material: material || null,
      layout: layout || null,
      size: size || null,
      message: message || null,
      attachment_path: attachmentPath,
      attachment_name: file?.name ?? null,
      attachment_type: file?.type ?? null,
      attachment_size: file?.size ?? null,
    });

    if (error) {
      if (attachmentPath) {
        await supabase.storage.from(ATTACHMENTS_BUCKET).remove([attachmentPath]);
      }
      console.error("Supabase lead insert failed:", error);
      return NextResponse.json(
        { error: "Не вдалося зберегти заявку." },
        { status: 500 },
      );
    }

    let emailSent = true;

    try {
      await sendLeadEmail({
        variant,
        name,
        phoneOrEmail,
        messengers: messengerValues,
        material: material || undefined,
        layout: layout || undefined,
        size: size || undefined,
        message: message || undefined,
        attachment: file && attachmentContent
          ? {
              filename: file.name,
              content: attachmentContent,
              contentType: file.type,
            }
          : undefined,
      });
    } catch (emailError) {
      emailSent = false;
      console.error("Lead email notification failed:", emailError);
    }

    return NextResponse.json(
      {
        success: true,
        emailSent,
        warning: emailSent
          ? undefined
          : "Заявку збережено, але email-сповіщення не було надіслано.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Lead API request failed:", error);
    return NextResponse.json(
      { error: "Сервіс заявок тимчасово недоступний." },
      { status: 500 },
    );
  }
}
