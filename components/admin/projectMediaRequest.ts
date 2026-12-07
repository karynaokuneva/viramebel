import type { AdminProject } from "./ProjectsList";

type Media = Pick<AdminProject, "photo_paths" | "is_published">;
export type MediaAction = "upload" | "cover" | "remove" | "publish" | "unpublish";

export async function updateProjectMedia(id: string, action: MediaAction, fields = new FormData()) {
  fields.set("projectId", String(id));
  fields.set("action", action);
  const response = await fetch("/api/admin/projects/media", { method: "POST", body: fields });
  if (response.status === 413) throw new Error("Фото має бути до 4 МБ.");
  const result = await response.json() as { project?: Media; error?: string; warning?: string };
  if (!response.ok || !result.project) {
    throw new Error(result.error ?? "Не вдалося зберегти зміни.");
  }
  return { project: result.project, warning: result.warning };
}
