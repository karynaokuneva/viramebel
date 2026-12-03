import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin/auth";

const ATTACHMENTS_BUCKET = "lead-attachments";
const SIGNED_URL_LIFETIME = 60 * 10;

export async function GET() {
  const { supabase, user, isAdmin } = await getAdminContext();

  if (!user) {
    return NextResponse.json({ error: "Потрібна авторизація." }, { status: 401 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Доступ заборонено." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("leads")
    .select(
      "id, name, phone_or_email, messengers, material, layout, size, message, attachment_path, attachment_name, attachment_type, attachment_size, created_at, status",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Admin leads query failed:", error);
    return NextResponse.json(
      { error: "Не вдалося завантажити заявки." },
      { status: 500 },
    );
  }

  const leads = await Promise.all(
    data.map(async (lead) => {
      if (!lead.attachment_path) {
        return { ...lead, attachment_url: null };
      }

      const { data: signedFile } = await supabase.storage
        .from(ATTACHMENTS_BUCKET)
        .createSignedUrl(lead.attachment_path, SIGNED_URL_LIFETIME);

      return {
        ...lead,
        attachment_url: signedFile?.signedUrl ?? null,
      };
    }),
  );

  return NextResponse.json({ leads });
}
