import { NextResponse } from "next/server";

import { getAdminContext } from "@/lib/admin/auth";
import {
  MAX_PROJECT_PHOTO_BYTES,
  MAX_PROJECT_PHOTOS,
  PROJECT_PHOTOS_BUCKET,
  PROJECT_PHOTO_TYPES,
} from "@/lib/catalog/projectPhotos";

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAdminContext();
  if (!user || !isAdmin) {
    return NextResponse.json(
      { error: user ? "Доступ заборонено." : "Потрібна авторизація." },
      { status: user ? 403 : 401 },
    );
  }

  const fields = await request.formData().catch(() => null);
  const projectId = fields?.get("projectId");
  if (typeof projectId !== "string" || !/^[\w-]{1,100}$/.test(projectId)) {
    return NextResponse.json({ error: "Некоректний ідентифікатор проєкту." }, { status: 400 });
  }

  const { data: project, error: lookupError } = await supabase
    .from("projects")
    .select("id, photo_paths, is_published, media_revision, categories(is_active)")
    .eq("id", projectId)
    .maybeSingle();

  if (lookupError || !project) {
    if (lookupError) console.error("Project media lookup failed:", lookupError);
    return NextResponse.json(
      { error: "Не вдалося завантажити проєкт." },
      { status: lookupError ? 500 : 404 },
    );
  }

  const photos: string[] = project.photo_paths;
  const storage = supabase.storage.from(PROJECT_PHOTOS_BUCKET);
  let uploadedPath: string | undefined;
  let removedPath: string | undefined;
  let update: { photo_paths?: string[]; is_published?: boolean };

  switch (fields?.get("action")) {
    case "upload": {
      const file = fields.get("file");
      if (!(file instanceof File) || !file.size || file.size > MAX_PROJECT_PHOTO_BYTES ||
          !Object.hasOwn(PROJECT_PHOTO_TYPES, file.type) || photos.length >= MAX_PROJECT_PHOTOS) {
        return NextResponse.json(
          { error: "Додайте фото JPG, PNG або WebP до 4 МБ. Максимум 12 фото на проєкт." },
          { status: 400 },
        );
      }

      const extension = PROJECT_PHOTO_TYPES[file.type as keyof typeof PROJECT_PHOTO_TYPES];
      uploadedPath = `${project.id}/${crypto.randomUUID()}.${extension}`;
      const { error } = await storage.upload(uploadedPath, file, { contentType: file.type });
      if (error) {
        console.error("Project photo upload failed:", error);
        return NextResponse.json({ error: "Не вдалося завантажити фото." }, { status: 500 });
      }
      update = { photo_paths: [...photos, uploadedPath] };
      break;
    }
    case "cover":
    case "remove": {
      const path = fields.get("path");
      if (typeof path !== "string" || !photos.includes(path)) {
        return NextResponse.json({ error: "Фото більше недоступне." }, { status: 404 });
      }
      const remaining = photos.filter((photo) => photo !== path);
      if (fields.get("action") === "cover") {
        update = { photo_paths: [path, ...remaining] };
      } else {
        if (project.is_published && remaining.length === 0) {
          return NextResponse.json(
            { error: "Щоб видалити останнє фото, спочатку зніміть проєкт з публікації." },
            { status: 400 },
          );
        }
        update = { photo_paths: remaining };
        removedPath = path;
      }
      break;
    }
    case "publish": {
      const category = Array.isArray(project.categories) ? project.categories[0] : project.categories;
      if (!photos.length || !category?.is_active) {
        return NextResponse.json(
          { error: "Для публікації потрібні активна категорія та щонайменше одне фото." },
          { status: 400 },
        );
      }
      update = { is_published: true };
      break;
    }
    case "unpublish":
      update = { is_published: false };
      break;
    default:
      return NextResponse.json({ error: "Невідома дія." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("projects")
    .update({ ...update, media_revision: project.media_revision + 1 })
    .eq("id", project.id)
    .eq("media_revision", project.media_revision)
    .select("photo_paths, is_published")
    .maybeSingle();

  if (!data || error) {
    if (uploadedPath && !error) {
      const { error: cleanupError } = await storage.remove([uploadedPath]);
      if (cleanupError) console.error("Unused project upload cleanup failed:", cleanupError);
    }
    if (error) console.error("Project media update failed:", error);
    return NextResponse.json(
      { error: "Не вдалося підтвердити зміни. Оновіть сторінку та перевірте проєкт." },
      { status: error ? 500 : 409 },
    );
  }

  if (removedPath) {
    const { error: cleanupError } = await storage.remove([removedPath]);
    if (cleanupError) {
      console.error("Removed project photo cleanup failed:", cleanupError);
      return NextResponse.json({
        project: data,
        warning: "Фото прибрано з проєкту, але не вдалося видалити файл зі сховища.",
      });
    }
  }

  return NextResponse.json({ project: data });
}
