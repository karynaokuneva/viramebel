import { NextResponse } from "next/server";

import { getAdminContext } from "@/lib/admin/auth";
import { PROJECT_PHOTOS_BUCKET } from "@/lib/catalog/projectPhotos";

const projectFields =
  "id, slug, title, category_id, cover_label, material, description, is_published, photo_paths, created_at, categories(title, slug), subcategories(title, slug)";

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
  return saveDraft(request, false);
}

export async function PATCH(request: Request) {
  return saveDraft(request, true);
}

async function saveDraft(request: Request, isEditing: boolean) {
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
  const projectId = typeof body?.projectId === "string" ? body.projectId : "";

  if (!title || title.length > 150 || description.length > 5000 ||
      !/^[\w-]{1,100}$/.test(categoryId) ||
      (isEditing
        ? !/^[\w-]{1,100}$/.test(projectId)
        : !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(draftId))) {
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

  if (isEditing) {
    const { data: current, error: lookupError } = await supabase
      .from("projects")
      .select("category_id")
      .eq("id", projectId)
      .eq("is_published", false)
      .maybeSingle();

    if (lookupError || !current) {
      return draftMutationResponse(current, lookupError, "Не вдалося завантажити чернетку.");
    }

    const categoryChanged = current.category_id !== category.id;
    const { data: project, error } = await supabase
      .from("projects")
      .update({
        title,
        description: description || null,
        category_id: category.id,
        ...(categoryChanged ? { subcategory_id: null } : {}),
      })
      .eq("id", projectId)
      .eq("category_id", current.category_id)
      .eq("is_published", false)
      .select(projectFields)
      .maybeSingle();

    return draftMutationResponse(project, error, "Не вдалося оновити чернетку.");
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

export async function DELETE(request: Request) {
  const { supabase, user, isAdmin } = await getAdminContext();

  if (!user || !isAdmin) {
    return NextResponse.json(
      { error: user ? "Доступ заборонено." : "Потрібна авторизація." },
      { status: user ? 403 : 401 },
    );
  }

  const projectId = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[\w-]{1,100}$/.test(projectId)) {
    return NextResponse.json({ error: "Некоректний ідентифікатор проєкту." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("is_published", false)
    .select("id, photo_paths")
    .maybeSingle();

  if (data?.photo_paths?.length) {
    const { error: storageError } = await supabase.storage
      .from(PROJECT_PHOTOS_BUCKET)
      .remove(data.photo_paths);
    if (storageError) {
      console.error("Deleted draft photo cleanup failed:", storageError);
      return NextResponse.json({
        project: data,
        warning: "Чернетку видалено, але не вдалося очистити її фотографії зі сховища.",
      });
    }
  }

  return draftMutationResponse(data, error, "Не вдалося видалити чернетку.");
}

function draftMutationResponse(project: unknown, error: unknown, failureMessage: string) {
  if (error) {
    console.error(failureMessage, error);
    return NextResponse.json({ error: failureMessage }, { status: 500 });
  }
  if (!project) {
    return NextResponse.json(
      { error: "Чернетка більше недоступна. Оновіть список проєктів." },
      { status: 404 },
    );
  }
  return NextResponse.json({ project });
}
