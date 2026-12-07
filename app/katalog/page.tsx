import Link from "next/link";
import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { getCatalogCategories } from "@/lib/catalog/getCategories";
import { getCatalogProjects } from "@/lib/catalog/getProjects";

import styles from "./katalog.module.css";

export const metadata: Metadata = {
  title: "Каталог меблів на замовлення в Одесі | ViraMebel",
  description:
    "Перегляньте приклади кухонь, шаф, гардеробних, віталень та інших меблів на замовлення від ViraMebel.",
};

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const categories = await getCatalogCategories();
  const projects = await getCatalogProjects();

  return (
    <main>
      <PageHeader
        title="Каталог меблів"
        subtitle="Оберіть категорію та перегляньте приклади індивідуальних меблевих рішень. Це портфоліо виконаних робіт, а не каталог готових товарів."
      />

      <div className={`container ${styles.layout}`}>
        <aside className={`card ${styles.sidebar}`}>
          <div className={styles.sidebarTitle}>Категорії</div>
          <nav className={styles.nav} aria-label="Категорії меблів">
            <div className={styles.navGroup}>
              <Link className={styles.navLink} href="/katalog">Усі проєкти</Link>
            </div>
            {categories.map((category) => (
              <div key={category.id} className={styles.navGroup}>
                <Link className={styles.navLink} href={`/katalog/${category.slug}`}>
                  {category.title}
                </Link>
                {category.sub ? (
                  <div className={styles.subLinks}>
                    {category.sub.map((subCategory) => (
                      <Link
                        key={subCategory.slug}
                        className={styles.subLink}
                        href={`/katalog/${category.slug}/${subCategory.slug}`}
                      >
                        {subCategory.title}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>
        </aside>

        <section aria-labelledby="catalog-projects-title">
          <div className={styles.topBar}>
            <div>
              <h2 id="catalog-projects-title" className={styles.sectionTitle}>Виконані проєкти</h2>
              <div className={styles.count}>Проєктів: {projects.length}</div>
            </div>
            <Link className={styles.cta} href="/rozrahunok">Замовити розрахунок</Link>
          </div>

          <div className={styles.grid}>
            {projects.map((project) => (
              <ProjectCard
                key={project.slug}
                href={`/portfolio/${project.slug}`}
                label={project.coverLabel}
                photoUrl={project.photoUrls?.[0]}
                title={project.title}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
