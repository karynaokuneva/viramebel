"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { PlaceholderImage } from "@/components/PlaceholderImage";
import { projectPhotoUrl } from "@/lib/catalog/projectPhotos";
import styles from "../../app/admin/admin.module.css";
import { AdminConfirm } from "./AdminConfirm";
import { AdminIcon } from "./AdminIcon";
import { ProjectDraftForm } from "./ProjectDraftForm";
import { ProjectMedia } from "./ProjectMedia";
import { updateProjectMedia } from "./projectMediaRequest";

type Relation = { title: string; slug: string };
export type AdminProject = {
  id: string;
  slug: string;
  title: string;
  category_id: string;
  cover_label: string;
  material: string | null;
  description: string | null;
  is_published: boolean;
  photo_paths: string[];
  created_at: string;
  categories: Relation | Relation[] | null;
  subcategories: Relation | Relation[] | null;
};

function categoryName(project: AdminProject) {
  const relation = project.categories;
  return (Array.isArray(relation) ? relation[0]?.title : relation?.title) ?? "Без категорії";
}

type Screen = { kind: "new" } | { kind: "project"; id: string };
type Confirmation = { project: AdminProject; action: "delete" | "publish" | "unpublish" };

export function ProjectsList() {
  const [projects, setProjects] = useState<AdminProject[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [listView, setListView] = useState(false);
  const [screen, setScreen] = useState<Screen | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/admin/projects", { signal: controller.signal });
        const result = await response.json() as { projects?: AdminProject[]; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Не вдалося завантажити проєкти.");
        setProjects(result.projects ?? []);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setLoadError(requestError instanceof Error ? requestError.message : "Не вдалося завантажити проєкти.");
        }
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  function patchProject(id: string, update: Partial<AdminProject>) {
    setProjects((current) => current?.map((project) => project.id === id ? { ...project, ...update } : project) ?? []);
  }

  async function applyAction({ project, action }: Confirmation) {
    setConfirmation(null);
    setPending(project.id);
    setNotice("");
    setError("");

    try {
      if (action === "delete") {
        const response = await fetch(`/api/admin/projects?id=${encodeURIComponent(project.id)}`, { method: "DELETE" });
        const result = await response.json() as { error?: string; warning?: string };
        if (!response.ok) throw new Error(result.error ?? "Не вдалося видалити проєкт.");
        setProjects((current) => current?.filter((item) => item.id !== project.id) ?? []);
        setNotice(result.warning ?? "Чернетку видалено.");
      } else {
        const result = await updateProjectMedia(project.id, action);
        patchProject(project.id, result.project);
        setNotice(result.warning ?? (action === "publish" ? "Проєкт опубліковано." : "Проєкт знято з публікації."));
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не вдалося виконати дію.");
    } finally {
      setPending(null);
    }
  }

  const selected = screen?.kind === "project" ? projects?.find((item) => item.id === screen.id) : undefined;
  const categories = [...new Set(projects?.map(categoryName))].sort((a, b) => a.localeCompare(b, "uk"));
  const search = query.trim().toLocaleLowerCase("uk");
  const visible = projects?.filter((project) =>
    (!category || categoryName(project) === category) &&
    (!status || project.is_published === (status === "published")) &&
    `${project.title || project.cover_label} ${categoryName(project)}`.toLocaleLowerCase("uk").includes(search));

  return (
    <>
      {screen ? (
        <section className={styles.projectEditor}>
          <button type="button" className={styles.backButton} onClick={() => setScreen(null)}>
            <AdminIcon name="back" /> Проєкти
          </button>
          <div className={styles.workspaceHeading}>
            <div>
              <h1 className={styles.workspaceTitle}>{selected ? "Редагування проєкту" : "Додати проєкт"}</h1>
              <p>{selected ? selected.title || selected.cover_label : "Заповніть основну інформацію про проєкт."}</p>
            </div>
            {selected?.is_published && (
              <Link className={styles.actionButton} href={`/portfolio/${selected.slug}`}>
                <AdminIcon name="view" /> Переглянути на сайті
              </Link>
            )}
          </div>
          <div className={styles.editorGrid}>
            {selected && (
              <aside className={styles.editorPanel}>
                <h2>Обкладинка</h2>
                <PlaceholderImage src={selected.photo_paths[0] ? projectPhotoUrl(selected.photo_paths[0]) : undefined}
                  label={selected.photo_paths[0] ? selected.title : "Обкладинку ще не додано"} height={244} />
              </aside>
            )}
            <section className={styles.editorPanel}>
              <h2>Основна інформація</h2>
              <ProjectDraftForm key={selected?.id ?? "new"} project={selected}
                onCancel={() => setScreen(null)}
                onCreated={(project, warning) => {
                  if (selected) patchProject(project.id, {
                    title: project.title, description: project.description, category_id: project.category_id,
                    categories: project.categories, subcategories: project.subcategories,
                  });
                  else setProjects((current) => [project, ...(current ?? []).filter((item) => item.id !== project.id)]);
                  setScreen({ kind: "project", id: project.id });
                  setNotice(warning ?? (selected ? "Зміни збережено."
                    : project.is_published ? "Проєкт опубліковано." : "Чернетку збережено."));
                }} />
            </section>
            {selected && (
              <aside className={styles.editorPanel}>
                <h2>Статус проєкту</h2>
                <span className={selected.is_published ? styles.published : styles.unpublished}>
                  {selected.is_published ? "Опубліковано" : "Чернетка"}
                </span>
                <p className={styles.editorCategory}><AdminIcon name="folder" /> {categoryName(selected)}</p>
              </aside>
            )}
          </div>
          {selected ? (
            <ProjectMedia key={selected.id} project={selected}
              onChange={(media) => patchProject(selected.id, media)} />
          ) : null}
        </section>
      ) : (
        <>
          <div className={styles.workspaceHeading}>
            <div><h1 className={styles.workspaceTitle}>Проєкти</h1><p>Керуйте меблевими проєктами та їх публікацією.</p></div>
            <button type="button" className={styles.primaryButton} disabled={!projects} onClick={() => {
              setNotice("");
              setError("");
              setScreen({ kind: "new" });
            }}>
              <AdminIcon name="plus" /> Додати проєкт
            </button>
          </div>
          <div className={styles.projectFilters}>
            <label className={styles.searchBox}>
              <AdminIcon name="search" />
              <input aria-label="Пошук проєктів" type="search" placeholder="Пошук проєктів…" value={query}
                onChange={(event) => setQuery(event.target.value)} />
            </label>
            <select className={styles.input} aria-label="Категорія" value={category}
              onChange={(event) => setCategory(event.target.value)}>
              <option value="">Усі категорії</option>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
            <select className={styles.input} aria-label="Статус" value={status}
              onChange={(event) => setStatus(event.target.value)}>
              <option value="">Усі статуси</option><option value="published">Опубліковані</option>
              <option value="draft">Чернетки</option>
            </select>
            <div className={styles.viewToggle} aria-label="Вигляд проєктів" role="group">
              <button type="button" aria-label="Плитка" aria-pressed={!listView} onClick={() => setListView(false)}>
                <AdminIcon name="grid" />
              </button>
              <button type="button" aria-label="Список" aria-pressed={listView} onClick={() => setListView(true)}>
                <AdminIcon name="list" />
              </button>
            </div>
          </div>
          {loadError ? <p className={styles.error} role="alert">{loadError}</p>
            : !projects ? <p role="status">Завантаження проєктів…</p>
            : !visible?.length ? <p className={styles.emptyState}>{projects.length ? "За цими фільтрами нічого не знайдено." : "Поки що немає проєктів."}</p>
            : null}
          <div className={listView ? styles.projectRows : styles.projectGrid}>
            {visible?.map((project) => (
              <article className={styles.workspaceCard} key={project.id}>
                <div className={styles.cardPhoto}>
                  <PlaceholderImage label={project.photo_paths[0] ? project.title : "Без обкладинки"} height={150}
                    src={project.photo_paths[0] ? projectPhotoUrl(project.photo_paths[0]) : undefined} />
                </div>
                <div className={styles.cardBody}>
                  <span className={project.is_published ? styles.published : styles.unpublished}>
                    {project.is_published ? "Опубліковано" : "Чернетка"}
                  </span>
                  <h2>{project.title || project.cover_label}</h2>
                  <p className={styles.editorCategory}><AdminIcon name="folder" /> {categoryName(project)}</p>
                  <div className={styles.cardActions}>
                    {project.is_published && (
                      <Link className={styles.softButton} href={`/portfolio/${project.slug}`}><AdminIcon name="view" /> Перегляд</Link>
                    )}
                    <button className={styles.actionButton} type="button" disabled={pending !== null} onClick={() => {
                      setError(""); setNotice(""); setScreen({ kind: "project", id: project.id });
                    }}><AdminIcon name="edit" /> Редагувати</button>
                    <button className={project.is_published ? styles.actionButton : styles.softButton} type="button"
                      disabled={pending !== null || (!project.is_published && !project.photo_paths.length)}
                      title={!project.is_published && !project.photo_paths.length ? "Спочатку додайте фото" : undefined}
                      onClick={() => setConfirmation({ project, action: project.is_published ? "unpublish" : "publish" })}>
                      {project.is_published ? "Зняти з публікації" : "Опублікувати"}
                    </button>
                    {!project.is_published && (
                      <button className={styles.dangerButton} type="button" disabled={pending !== null}
                        onClick={() => setConfirmation({ project, action: "delete" })}>
                        <AdminIcon name="trash" /> Видалити
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      {notice && <p className={styles.adminNotice} role="status">{notice}</p>}
      {error && <p className={styles.adminNotice} role="alert">{error}</p>}
      {confirmation && (
        <AdminConfirm
          title={confirmation.action === "delete" ? "Видалити проєкт?" : confirmation.action === "publish" ? "Опублікувати проєкт?" : "Зняти проєкт з публікації?"}
          message={confirmation.action === "delete"
            ? `Проєкт «${confirmation.project.title}» буде остаточно видалено.`
            : `Проєкт «${confirmation.project.title}» ${confirmation.action === "publish" ? "з’явиться в каталозі сайту." : "буде приховано з каталогу."}`}
          action={confirmation.action === "delete" ? "Видалити проєкт" : confirmation.action === "publish" ? "Опублікувати" : "Зняти з публікації"}
          danger={confirmation.action === "delete"}
          onCancel={() => setConfirmation(null)} onConfirm={() => void applyAction(confirmation)} />
      )}
    </>
  );
}
