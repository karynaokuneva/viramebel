import { NextResponse } from "next/server";

import { getAdminContext } from "@/lib/admin/auth";

const projectFields =
  "id, slug, title, cover_label, material, description, is_published, created_at, categories(title, slug), subcategories(title, slug)";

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
    .select(projectFields)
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

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAdminContext();

  if (!user || !isAdmin) {
    return NextResponse.json(
      { error: user ? "Доступ заборонено." : "Потрібна авторизація." },
      { status: user ? 403 : 401 },
    );
  }

  const body: Record<string, unknown> | null = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const categoryId = typeof body?.categoryId === "string" ? body.categoryId : "";
  const draftId = typeof body?.draftId === "string" ? body.draftId : "";

  if (!title || title.length > 150 || description.length > 5000 ||
      !/^[\w-]{1,100}$/.test(categoryId) ||
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(draftId)) {
    return NextResponse.json({ error: "Перевірте назву, категорію та опис." }, { status: 400 });
  }

  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id")
    .eq("id", categoryId)
    .eq("is_active", true)
    .maybeSingle();

  if (categoryError || !category) {
    if (categoryError) console.error("Draft category lookup failed:", categoryError);
    return NextResponse.json(
      { error: categoryError ? "Не вдалося перевірити категорію." : "Оберіть доступну категорію." },
      { status: categoryError ? 500 : 400 },
    );
  }

  const slug = `project-${draftId}`;
  const { data, error } = await supabase
    .from("projects")
    .upsert(
      {
        slug,
        title,
        description: description || null,
        category_id: category.id,
        cover_label: title,
        gallery_labels: [],
        is_published: false,
      },
      { onConflict: "slug", ignoreDuplicates: true },
    )
    .select(projectFields)
    .maybeSingle();

  if (error) {
    console.error("Admin draft insert failed:", error);
    return NextResponse.json({ error: "Не вдалося зберегти чернетку." }, { status: 500 });
  }

  if (data) return NextResponse.json({ project: data }, { status: 201 });

  // The same submission may have succeeded before its response reached the browser.
  const { data: existing, error: lookupError } = await supabase
    .from("projects")
    .select(projectFields)
    .eq("slug", slug)
    .maybeSingle();

  if (lookupError || !existing) {
    console.error("Admin draft retry lookup failed:", lookupError);
    return NextResponse.json({ error: "Не вдалося підтвердити збереження чернетки." }, { status: 500 });
  }

  return NextResponse.json({ project: existing });
}
