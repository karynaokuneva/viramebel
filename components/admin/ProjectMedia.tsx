"use client";

import { useState, type FormEvent } from "react";

import { PlaceholderImage } from "@/components/PlaceholderImage";
import { MAX_PROJECT_PHOTOS, PROJECT_PHOTO_TYPES, projectPhotoUrl } from "@/lib/catalog/projectPhotos";
import styles from "../../app/admin/admin.module.css";
import type { AdminProject } from "./ProjectsList";

type Media = Pick<AdminProject, "photo_paths" | "is_published">;
type Action = "upload" | "cover" | "remove" | "publish" | "unpublish";

export function ProjectMedia({
  project,
  onChange,
}: {
  project: AdminProject;
  onChange: (media: Media) => void;
}) {
  const [pending, setPending] = useState<Action | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function save(action: Action, fields = new FormData()) {
    if (pending) return false;
    fields.set("projectId", String(project.id));
    fields.set("action", action);
    setPending(action);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/projects/media", { method: "POST", body: fields });
      if (response.status === 413) throw new Error("Фото має бути до 4 МБ.");
      const result = await response.json() as { project?: Media; error?: string; warning?: string };
      if (!response.ok || !result.project) {
        throw new Error(result.error ?? "Не вдалося зберегти зміни.");
      }
      onChange(result.project);
      if (result.warning) setError(result.warning);
      else setNotice("Зміни збережено.");
      return true;
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не вдалося зберегти зміни.");
      return false;
    } finally {
      setPending(null);
    }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await save("upload", new FormData(form))) form.reset();
  }

  function changePhoto(action: "cover" | "remove", path: string) {
    if (action === "remove" && !window.confirm("Видалити це фото?")) return;
    const fields = new FormData();
    fields.set("path", path);
    void save(action, fields);
  }

  return (
    <details className={styles.projectMedia}>
      <summary>Фото й публікація</summary>
      {project.photo_paths.length > 0 && (
        <div className={styles.projectPhotos}>
          {project.photo_paths.map((path, index) => (
            <div key={path} className={styles.form}>
              <PlaceholderImage src={projectPhotoUrl(path)} height={120} label={`Фото ${index + 1}`} />
              {index === 0 ? <span>Обкладинка</span> : (
                <button className={styles.input} type="button" disabled={pending !== null}
                  onClick={() => changePhoto("cover", path)}>Зробити обкладинкою</button>
              )}
              <button className={styles.input} type="button" disabled={pending !== null}
                onClick={() => changePhoto("remove", path)}>Видалити фото</button>
            </div>
          ))}
        </div>
      )}
      {project.photo_paths.length < MAX_PROJECT_PHOTOS && (
        <form className={styles.form} onSubmit={upload}>
          <label className={styles.label}>
            Додати фото (JPG, PNG, WebP до 4 МБ)
            <input className={styles.input} name="file" type="file" required
              accept={Object.keys(PROJECT_PHOTO_TYPES).join(",")} disabled={pending !== null} />
          </label>
          <div className={styles.projectActions}>
            <button className={styles.button} disabled={pending !== null}>
              {pending === "upload" ? "Завантаження…" : "Завантажити фото"}
            </button>
          </div>
        </form>
      )}
      <div className={styles.projectActions}>
        {project.is_published ? (
          <>
            <button className={styles.input} type="button" disabled={pending !== null}
              onClick={() => void save("unpublish")}>Зняти з публікації</button>
            <a className={styles.link} href={`/portfolio/${project.slug}`}>Відкрити на сайті</a>
          </>
        ) : (
          <button className={styles.button} type="button" disabled={pending !== null || !project.photo_paths.length}
            onClick={() => void save("publish")}>Опублікувати</button>
        )}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div role="status">{notice}</div>
    </details>
  );
}
