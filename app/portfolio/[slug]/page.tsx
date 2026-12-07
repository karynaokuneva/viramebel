import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { LeadForm } from "@/components/LeadForm";
import { PageHeader } from "@/components/PageHeader";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import type { Category } from "@/data/categories";
import { projects as fallbackProjects } from "@/data/projects";
import { getCatalogCategories } from "@/lib/catalog/getCategories";
import { getCatalogProjects } from "@/lib/catalog/getProjects";

import styles from "./project.module.css";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return fallbackProjects.map((project) => ({ slug: project.slug }));
}

function getCategory(categories: Category[], slug: string) {
  return categories.find((category) => category.slug === slug);
}

function getCategoryTitle(categories: Category[], slug: string) {
  return getCategory(categories, slug)?.title ?? slug;
}

function getSubcategoryTitle(categories: Category[], categorySlug: string, subSlug?: string) {
  if (!subSlug) return undefined;
  return getCategory(categories, categorySlug)?.sub?.find((sub) => sub.slug === subSlug)?.title ?? subSlug;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const projects = await getCatalogProjects();
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) return { title: "Проєкт не знайдено | ViraMebel" };

  return {
    title: `${project.title ?? "Меблі на замовлення"} | ViraMebel`,
    description:
      project.description ??
      "Приклад меблів на замовлення від ViraMebel. Обговоримо схоже рішення для вашого приміщення.",
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const categories = await getCatalogCategories();
  const projects = await getCatalogProjects();
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) return notFound();

  const categoryTitle = getCategoryTitle(categories, project.categorySlug);
  const subcategoryTitle = getSubcategoryTitle(categories, project.categorySlug, project.subSlug);
  const relatedProjects = projects
    .filter((item) => item.categorySlug === project.categorySlug && item.slug !== project.slug)
    .slice(0, 3);

  return (
    <main>
      <div className={`container ${styles.breadcrumbs}`}>
        <Link href="/katalog">Каталог</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/katalog/${project.categorySlug}`}>{categoryTitle}</Link>
        <span aria-hidden="true">/</span>
        <span>{project.title ?? "Проєкт"}</span>
      </div>

      <PageHeader
        title={project.title ?? "Меблі на замовлення"}
        subtitle={`${categoryTitle}${subcategoryTitle ? ` • ${subcategoryTitle}` : ""}`}
      />

      <div className={`container ${styles.wrap}`}>
        <div className={`card ${styles.media}`}>
          <PlaceholderImage label={project.coverLabel} height={420} src={project.photoUrls?.[0]} />
          <div className={styles.gallery}>
            {project.photoUrls?.length ? project.photoUrls.slice(1).map((src, index) => (
              <div key={src} className={styles.thumb}>
                <PlaceholderImage src={src} label={`${project.title ?? project.coverLabel} — фото ${index + 2}`} height={120} />
              </div>
            )) : project.galleryLabels.map((label) => (
              <div key={label} className={styles.thumb}>
                <PlaceholderImage label={label} height={120} />
              </div>
            ))}
          </div>
        </div>

        <aside className={`card ${styles.info}`}>
          <div className={styles.metaRow}>
            <span className={styles.badge}>{categoryTitle}</span>
            {project.material ? <span className={styles.badgeMuted}>{project.material}</span> : null}
          </div>

          <h2 className={styles.infoTitle}>Про цей проєкт</h2>
          <p className={project.description ? styles.desc : styles.descMuted}>
            {project.description ??
              "Інформацію про матеріали та особливості цього проєкту можна уточнити під час консультації."}
          </p>

          <div className={styles.actions}>
            <Link className={styles.primary} href="/rozrahunok">Замовити схожий проєкт</Link>
            <Link className={styles.secondary} href="/kontakty">Зв’язатися з нами</Link>
          </div>

          <div className={styles.form}>
            <LeadForm variant="contact" />
          </div>
        </aside>
      </div>

      {relatedProjects.length > 0 ? (
        <section className={styles.relatedSection}>
          <div className="container">
            <h2 className={styles.relatedTitle}>Схожі проєкти</h2>
            <div className={styles.relatedGrid}>
              {relatedProjects.map((related) => (
                <Link key={related.slug} href={`/portfolio/${related.slug}`} className={styles.relatedCard}>
                  <PlaceholderImage label={related.coverLabel} height={220} src={related.photoUrls?.[0]} />
                  <span>{related.title ?? related.coverLabel}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
