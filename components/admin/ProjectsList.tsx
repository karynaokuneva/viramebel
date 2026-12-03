"use client";

import { useEffect, useState } from "react";

import styles from "../../app/admin/admin.module.css";

type Project = {
  id: string;
  slug: string;
  title: string;
  cover_label: string;
  material: string | null;
  description: string | null;
  is_published: boolean;
  created_at: string;
  categories: { title: string; slug: string } | { title: string; slug: string }[] | null;
  subcategories:
    | { title: string; slug: string }
    | { title: string; slug: string }[]
    | null;
};

function getRelationTitle(
  relation: Project["categories"] | Project["subcategories"],
) {
  return Array.isArray(relation) ? relation[0]?.title : relation?.title;
}

export function ProjectsList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/projects")
      .then(async (response) => {
        const result = (await response.json()) as {
          projects?: Project[];
          error?: string;
        };

        if (!response.ok) {
          throw new Error(result.error ?? "Не вдалося завантажити проєкти.");
        }

        setProjects(result.projects ?? []);
      })
      .catch((requestError) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Не вдалося завантажити проєкти.",
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <p className={styles.muted}>Завантаження проєктів...</p>;
  }

  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  if (projects.length === 0) {
    return <p className={styles.muted}>Поки що немає доданих проєктів.</p>;
  }

  return (
    <div className={styles.projectsList}>
      {projects.map((project) => (
        <article className={styles.projectItem} key={project.id}>
          <div className={styles.projectHeader}>
            <div>
              <h2 className={styles.projectName}>{project.title || project.cover_label}</h2>
              <p className={styles.muted}>/{project.slug}</p>
            </div>
            <span className={project.is_published ? styles.published : styles.unpublished}>
              {project.is_published ? "Опубліковано" : "Приховано"}
            </span>
          </div>

          <div className={styles.projectDetails}>
            {getRelationTitle(project.categories) ? (
              <span>Категорія: {getRelationTitle(project.categories)}</span>
            ) : null}
            {getRelationTitle(project.subcategories) ? (
              <span>Підкатегорія: {getRelationTitle(project.subcategories)}</span>
            ) : null}
            {project.material ? <span>Матеріал: {project.material}</span> : null}
          </div>

          {project.description ? (
            <p className={styles.projectDescription}>{project.description}</p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
