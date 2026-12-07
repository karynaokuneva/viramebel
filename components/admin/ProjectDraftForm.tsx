"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { MAX_PROJECT_PHOTO_BYTES, MAX_PROJECT_PHOTOS, PROJECT_PHOTO_TYPES } from "@/lib/catalog/projectPhotos";
import styles from "../../app/admin/admin.module.css";
import { AdminIcon } from "./AdminIcon";
import type { AdminProject } from "./ProjectsList";
import { updateProjectMedia } from "./projectMediaRequest";

type Category = { id: string; title: string };

export function ProjectDraftForm({
  onCreated,
  onCancel,
  project,
}: {
  onCreated: (project: AdminProject, warning?: string) => void;
  onCancel: () => void;
  project?: AdminProject;
}) {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [categoryError, setCategoryError] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const draftId = useRef<string | null>(null);
  const isLocked = Boolean(project?.is_published);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch("/api/catalog/categories", { signal: controller.signal });
        if (!response.ok) throw new Error("Category request failed");
        const result = await response.json() as { categories: Category[] };
        setCategories(result.categories);
      } catch {
        if (!controller.signal.aborted) {
          setCategoryError("Не вдалося завантажити категорії. Закрийте форму та відкрийте її знову.");
        }
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || isLocked) return;

    const fields = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const shouldPublish = !project && submitter?.getAttribute("value") === "publish";
    const photos = [fields.get("cover"), ...fields.getAll("gallery")]
      .filter((file): file is File => file instanceof File && file.size > 0);
    setError("");

    if (photos.length > MAX_PROJECT_PHOTOS || photos.some((photo) =>
      photo.size > MAX_PROJECT_PHOTO_BYTES || !Object.hasOwn(PROJECT_PHOTO_TYPES, photo.type))) {
      setError("Додайте до 12 фото у форматі JPG, PNG або WebP розміром до 4 МБ кожне.");
      return;
    }

    if (shouldPublish && !photos.length) {
      setError("Для публікації додайте хоча б одну фотографію.");
      return;
    }

    setIsSaving(true);

    try {
      if (!project) draftId.current ??= crypto.randomUUID();
      const response = await fetch("/api/admin/projects", {
        method: project ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftId: draftId.current,
          projectId: project ? String(project.id) : undefined,
          title: fields.get("title"),
          categoryId: fields.get("categoryId"),
          description: fields.get("description"),
        }),
      });
      const result = await response.json() as { project?: AdminProject; error?: string };
      if (!response.ok || !result.project) {
        throw new Error(result.error ?? "Не вдалося зберегти чернетку.");
      }
      let saved = result.project;
      try {
        for (const file of photos) {
          const upload = new FormData();
          upload.set("file", file);
          const media = await updateProjectMedia(saved.id, "upload", upload);
          saved = { ...saved, ...media.project };
        }
        if (shouldPublish) {
          const media = await updateProjectMedia(saved.id, "publish");
          saved = { ...saved, ...media.project };
        }
      } catch {
        onCreated(saved, "Чернетку збережено. Перевірте галерею та повторіть завантаження відсутніх фото або публікацію.");
        return;
      }
      onCreated(saved);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не вдалося зберегти чернетку.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label className={styles.label}>
        Назва проєкту
        <input className={styles.input} name="title" defaultValue={project?.title}
          placeholder="Наприклад, світла кухня з матовими фасадами"
          required maxLength={150} disabled={isSaving || isLocked} />
      </label>
      <label className={styles.label}>
        Категорія
        <select key={categories ? "loaded" : "loading"} className={styles.input}
          name="categoryId" defaultValue={project?.category_id ?? ""} required
          disabled={isSaving || isLocked || !categories?.length}>
          <option value="">Оберіть категорію</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>{category.title}</option>
          ))}
        </select>
      </label>
      {categoryError && <p className={styles.error} role="alert">{categoryError}</p>}
      {categories?.length === 0 && <p className={styles.muted}>Немає доступних категорій.</p>}
      <label className={styles.label}>
        Опис проєкту
        <textarea className={styles.input} name="description" defaultValue={project?.description ?? ""}
          placeholder="Розкажіть про матеріали та особливості проєкту"
          rows={5} maxLength={5000} disabled={isSaving || isLocked} />
      </label>
      {!project && (
        <div className={styles.createMediaGrid}>
          <label className={`${styles.label} ${styles.uploadBox}`}>
            <AdminIcon name="projects" /> Обкладинка проєкту
            <input name="cover" type="file" accept={Object.keys(PROJECT_PHOTO_TYPES).join(",")} disabled={isSaving} />
          </label>
          <label className={`${styles.label} ${styles.uploadBox}`}>
            <AdminIcon name="projects" /> Галерея проєкту
            <input name="gallery" type="file" multiple accept={Object.keys(PROJECT_PHOTO_TYPES).join(",")} disabled={isSaving} />
          </label>
          <small className={styles.muted}>JPG, PNG або WebP до 4 МБ. Якщо обкладинку не вибрано, нею стане перше фото.</small>
        </div>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {isLocked && <p className={styles.muted}>Щоб змінити основну інформацію, зніміть проєкт з публікації.</p>}
      <div className={styles.editorActions}>
        <button className={project ? styles.primaryButton : styles.softButton} disabled={isSaving || isLocked || !categories?.length}>
          {isSaving ? "Збереження…" : project ? "Зберегти зміни" : "Зберегти чернетку"}
        </button>
        {!project && (
          <button type="submit" value="publish" className={styles.primaryButton} disabled={isSaving || !categories?.length}>
            Опублікувати проєкт
          </button>
        )}
        <button className={styles.actionButton} type="button" onClick={onCancel} disabled={isSaving}>
          Скасувати
        </button>
      </div>
    </form>
  );
}
