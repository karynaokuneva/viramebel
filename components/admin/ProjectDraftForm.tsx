"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import styles from "../../app/admin/admin.module.css";
import type { AdminProject } from "./ProjectsList";

type Category = { id: string; title: string };

export function ProjectDraftForm({
  onCreated,
  onCancel,
  project,
}: {
  onCreated: (project: AdminProject) => void;
  onCancel: () => void;
  project?: AdminProject;
}) {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [categoryError, setCategoryError] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const draftId = useRef<string | null>(null);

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
    if (isSaving) return;

    const fields = new FormData(event.currentTarget);
    setError("");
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
      onCreated(result.project);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не вдалося зберегти чернетку.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label className={styles.label}>
        Назва
        <input className={styles.input} name="title" defaultValue={project?.title}
          required maxLength={150} disabled={isSaving} />
      </label>
      <label className={styles.label}>
        Категорія
        <select key={categories ? "loaded" : "loading"} className={styles.input}
          name="categoryId" defaultValue={project?.category_id ?? ""} required
          disabled={isSaving || !categories?.length}>
          <option value="">Оберіть категорію</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>{category.title}</option>
          ))}
        </select>
      </label>
      {categoryError && <p className={styles.error} role="alert">{categoryError}</p>}
      {categories?.length === 0 && <p className={styles.muted}>Немає доступних категорій.</p>}
      <label className={styles.label}>
        Опис
        <textarea className={styles.input} name="description" defaultValue={project?.description ?? ""}
          rows={4} maxLength={5000} disabled={isSaving} />
      </label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.projectActions}>
        <button className={styles.button} disabled={isSaving || !categories?.length}>
          {isSaving ? "Збереження…" : "Зберегти чернетку"}
        </button>
        <button className={styles.input} type="button" onClick={onCancel} disabled={isSaving}>
          Скасувати
        </button>
      </div>
    </form>
  );
}
