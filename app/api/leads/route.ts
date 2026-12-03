import { NextResponse } from "next/server";

import { sendLeadEmail } from "@/lib/email/mailer";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type LeadVariant = "contact" | "estimate";

type LeadBody = {
  variant?: LeadVariant;
  name?: unknown;
  phoneOrEmail?: unknown;
  messengers?: unknown;
  material?: unknown;
  layout?: unknown;
  size?: unknown;
  message?: unknown;
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function messengers(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export async function POST(request: Request) {
  let body: LeadBody;

  try {
    body = (await request.json()) as LeadBody;
  } catch {
    return NextResponse.json(
      { error: "Некоректний формат даних." },
      { status: 400 },
    );
  }

  const name = text(body.name);
  const phoneOrEmail = text(body.phoneOrEmail);
  const variant = body.variant === "estimate" ? "estimate" : "contact";
  const size = text(body.size);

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
    const { error } = await supabase.from("leads").insert({
      name,
      phone_or_email: phoneOrEmail,
      messengers: messengers(body.messengers),
      material: text(body.material) || null,
      layout: text(body.layout) || null,
      size: size || null,
      message: text(body.message) || null,
    });

    if (error) {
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
        messengers: messengers(body.messengers),
        material: text(body.material) || undefined,
        layout: text(body.layout) || undefined,
        size: size || undefined,
        message: text(body.message) || undefined,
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
