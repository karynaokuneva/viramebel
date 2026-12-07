"use client";

import { useState, type FormEvent } from "react";

import { PlaceholderImage } from "@/components/PlaceholderImage";
import { MAX_PROJECT_PHOTOS, PROJECT_PHOTO_TYPES, projectPhotoUrl } from "@/lib/catalog/projectPhotos";
import styles from "../../app/admin/admin.module.css";
import type { AdminProject } from "./ProjectsList";
import { AdminConfirm } from "./AdminConfirm";
import { AdminIcon } from "./AdminIcon";
import { updateProjectMedia, type MediaAction } from "./projectMediaRequest";

type Media = Pick<AdminProject, "photo_paths" | "is_published">;

export function ProjectMedia({
  project,
  onChange,
}: {
  project: AdminProject;
  onChange: (media: Media) => void;
}) {
  const [pending, setPending] = useState<MediaAction | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmation, setConfirmation] = useState<"publish" | "unpublish" | null>(null);

  async function save(action: MediaAction, fields = new FormData()) {
    if (pending) return false;
    setPending(action);
    setError("");
    setNotice("");

    try {
      const result = await updateProjectMedia(project.id, action, fields);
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
    <section className={styles.editorPanel}>
      <div className={styles.galleryHeading}>
        <div><h2>Галерея проєкту</h2><p>Додавайте фотографії та вибирайте обкладинку.</p></div>
        <div className={styles.editorActions}>
          <button type="button" className={project.is_published ? styles.actionButton : styles.primaryButton}
            disabled={pending !== null || (!project.is_published && !project.photo_paths.length)}
            onClick={() => setConfirmation(project.is_published ? "unpublish" : "publish")}>
            <AdminIcon name="publish" />
            {project.is_published ? "Зняти з публікації" : "Опублікувати проєкт"}
          </button>
        </div>
      </div>
      {project.photo_paths.length > 0 && (
        <div className={styles.projectPhotos}>
          {project.photo_paths.map((path, index) => (
            <div key={path} className={styles.mediaTile}>
              <PlaceholderImage src={projectPhotoUrl(path)} height={120} label={`Фото ${index + 1}`} />
              {index === 0 ? <span>Обкладинка</span> : (
                <button className={styles.actionButton} type="button" disabled={pending !== null}
                  onClick={() => changePhoto("cover", path)}>Зробити обкладинкою</button>
              )}
              <button className={styles.dangerButton} type="button" disabled={pending !== null}
                onClick={() => changePhoto("remove", path)}>Видалити фото</button>
            </div>
          ))}
        </div>
      )}
      {project.photo_paths.length < MAX_PROJECT_PHOTOS && (
        <form className={styles.uploadBox} onSubmit={upload}>
          <label className={styles.label}>
            Додати фото (JPG, PNG, WebP до 4 МБ)
            <input className={styles.input} name="file" type="file" required
              accept={Object.keys(PROJECT_PHOTO_TYPES).join(",")} disabled={pending !== null} />
          </label>
          <div className={styles.editorActions}>
            <button className={styles.softButton} disabled={pending !== null}>
              {pending === "upload" ? "Завантаження…" : "Завантажити фото"}
            </button>
          </div>
        </form>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div role="status">{notice}</div>
      {confirmation && (
        <AdminConfirm title={confirmation === "publish" ? "Опублікувати проєкт?" : "Зняти проєкт з публікації?"}
          message={`Проєкт «${project.title}» ${confirmation === "publish" ? "з’явиться в каталозі сайту." : "буде приховано з каталогу."}`}
          action={confirmation === "publish" ? "Опублікувати" : "Зняти з публікації"}
          onCancel={() => setConfirmation(null)} onConfirm={() => {
            setConfirmation(null);
            void save(confirmation);
          }} />
      )}
    </section>
  );
}
