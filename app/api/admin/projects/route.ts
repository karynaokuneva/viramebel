import { NextResponse } from "next/server";

import { getAdminContext } from "@/lib/admin/auth";

export async function GET() {
  const { supabase, user, isAdmin } = await getAdminContext();

  if (!user) {
    return NextResponse.json({ error: "Потрібна авторизація." }, { status: 401 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Доступ заборонено." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, slug, title, cover_label, material, description, is_published, created_at, categories(title, slug), subcategories(title, slug)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Admin projects query failed:", error);
    return NextResponse.json(
      { error: "Не вдалося завантажити проєкти." },
      { status: 500 },
    );
  }

  return NextResponse.json({ projects: data ?? [] });
}
