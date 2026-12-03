import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin/auth";

const ALLOWED_STATUSES = new Set(["new", "in_progress", "completed"]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { supabase, user, isAdmin } = await getAdminContext();

  if (!user) {
    return NextResponse.json({ error: "Потрібна авторизація." }, { status: 401 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Доступ заборонено." }, { status: 403 });
  }

  const body = (await request.json()) as { status?: unknown };
  const status = typeof body.status === "string" ? body.status : "";
  const { id } = await params;

  if (!ALLOWED_STATUSES.has(status)) {
    return NextResponse.json({ error: "Некоректний статус заявки." }, { status: 400 });
  }

  const { data: updatedLead, error } = await supabase
    .from("leads")
    .update({ status })
    .eq("id", id)
    .select("id, status")
    .maybeSingle();

  if (error) {
    console.error("Admin lead status update failed:", error);
    return NextResponse.json(
      { error: "Не вдалося оновити статус заявки." },
      { status: 500 },
    );
  }

  if (!updatedLead) {
    return NextResponse.json(
      { error: "Заявку не знайдено або оновлення заборонено." },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true, status: updatedLead.status });
}
