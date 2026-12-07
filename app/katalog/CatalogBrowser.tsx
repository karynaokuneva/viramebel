"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { ProjectCard } from "@/components/ProjectCard";
import type { Category } from "@/data/categories";
import type { Project } from "@/data/projects";
import styles from "./katalog.module.css";

function CatalogIcon({ name }: { name: "grid" | "list" | "search" | "arrow" | "measure" | "home" }) {
  const paths = {
    grid: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
    list: "M8 5h12 M8 12h12 M8 19h12 M4 5h.01 M4 12h.01 M4 19h.01",
    search: "M17 17l4 4 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
    arrow: "M4 12h15m-6-6 6 6-6 6",
    measure: "M3 16 16 3l5 5L8 21z M7 12l2 2m2-6 2 2m2-6 2 2",
    home: "m3 11 9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6",
  };
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const collator = new Intl.Collator("uk");

export function CatalogBrowser({ categories, projects, category, subcategory }: {
  categories: Category[];
  projects: Project[];
  category?: Category;
  subcategory?: { slug: string; title: string };
}) {
  const [query, setQuery] = useState("");
  const [materials, setMaterials] = useState<string[]>([]);
  const [order, setOrder] = useState("newest");
  const [listView, setListView] = useState(false);
  const scoped = projects.filter((project) =>
    (!category || project.categorySlug === category.slug) &&
    (!subcategory || project.subSlug === subcategory.slug));
  const materialOptions = [...new Set(scoped.flatMap(({ material }) => material?.trim() || []))].sort(collator.compare);
  const search = query.trim().toLocaleLowerCase("uk");
  const results = scoped.filter((project) => {
    const categoryTitle = categories.find(({ slug }) => slug === project.categorySlug)?.title;
    return (!materials.length || materials.includes(project.material?.trim() ?? "")) &&
      [project.title, project.coverLabel, project.material, project.description, categoryTitle]
        .join(" ").toLocaleLowerCase("uk").includes(search);
  });
  if (order === "oldest") results.reverse();
  if (order === "title") results.sort((a, b) => collator.compare(a.title ?? a.coverLabel, b.title ?? b.coverLabel));

  const showCategories = !category && !search && !materials.length;
  const title = subcategory?.title ?? category?.title ?? "Каталог меблевих рішень";
  const projectClass = listView ? styles.projectList : styles.projectGrid;

  return (
    <main className={styles.catalog}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <h2>Категорії</h2>
          <nav className={styles.nav} aria-label="Категорії меблів">
            <Link href="/katalog" aria-current={!category ? "page" : undefined}>
              <span>Усі проєкти</span><small>{projects.length}</small>
            </Link>
            {categories.map((item) => (
              <Link key={item.id} href={`/katalog/${item.slug}`}
                aria-current={item.slug === category?.slug ? (subcategory ? "location" : "page") : undefined}>
                <span>{item.title}</span><small>{projects.filter((project) => project.categorySlug === item.slug).length}</small>
              </Link>
            ))}
          </nav>
          {!!category?.sub?.length && (
            <div className={styles.facet}>
              <h2>Підкатегорії</h2>
              <nav className={styles.nav} aria-label="Підкатегорії меблів">
                <Link href={`/katalog/${category.slug}`} aria-current={!subcategory ? "page" : undefined}>
                  Уся категорія
                </Link>
                {category.sub.map((sub) => (
                  <Link key={sub.slug} href={`/katalog/${category.slug}/${sub.slug}`}
                    aria-current={sub.slug === subcategory?.slug ? "page" : undefined}>{sub.title}</Link>
                ))}
              </nav>
            </div>
          )}
          {materialOptions.length > 0 && (
            <details className={styles.facet} open>
              <summary>Матеріал</summary>
              <div className={styles.materials}>
                {materialOptions.map((material) => (
                  <label key={material}>
                    <input type="checkbox" checked={materials.includes(material)} onChange={(event) => {
                      const checked = event.target.checked;
                      setMaterials((current) => checked ? [...current, material] : current.filter((value) => value !== material));
                    }} />
                    <span>{material}</span>
                    <small>{scoped.filter((project) => project.material?.trim() === material).length}</small>
                  </label>
                ))}
              </div>
            </details>
          )}
          {(query || materials.length > 0 || order !== "newest") && (
            <button type="button" className={styles.reset} onClick={() => {
              setQuery(""); setMaterials([]); setOrder("newest");
            }}>Скинути фільтри</button>
          )}
        </aside>

        <div className={styles.content}>
          <nav className={styles.breadcrumbs} aria-label="Навігаційний шлях">
            <Link href="/" aria-label="Головна"><CatalogIcon name="home" /></Link><span aria-hidden="true">›</span>
            {category ? <Link href="/katalog">Каталог</Link> : <span aria-current="page">Каталог</span>}
            {category && <><span aria-hidden="true">›</span>
              {subcategory ? <Link href={`/katalog/${category.slug}`}>{category.title}</Link> : <span aria-current="page">{category.title}</span>}
            </>}
            {subcategory && <><span aria-hidden="true">›</span><span aria-current="page">{subcategory.title}</span></>}
          </nav>
          <h1>{title}</h1>
          <p className={styles.intro}>{category ? "Виконані меблеві проєкти на замовлення." : "Оберіть категорію та перегляньте приклади індивідуальних меблевих рішень."}</p>

          <div className={styles.toolbar}>
            <label className={styles.search}>
              <CatalogIcon name="search" />
              <input type="search" aria-label="Пошук по каталогу" placeholder="Пошук по каталогу…" value={query}
                onChange={(event) => setQuery(event.target.value)} />
            </label>
            <select className={styles.sort} aria-label="Сортування проєктів" value={order}
              onChange={(event) => setOrder(event.target.value)}>
              <option value="newest">Спочатку нові</option><option value="oldest">Спочатку давні</option>
              <option value="title">За назвою</option>
            </select>
            <div className={styles.view} role="group" aria-label="Вигляд каталогу">
              <button type="button" aria-pressed={!listView} aria-label="Плитка" onClick={() => setListView(false)}><CatalogIcon name="grid" /></button>
              <button type="button" aria-pressed={listView} aria-label="Список" onClick={() => setListView(true)}><CatalogIcon name="list" /></button>
            </div>
          </div>

          {showCategories && (
            <section className={listView ? styles.categoryList : styles.categoryGrid} aria-label="Категорії каталогу">
              {categories.map((item) => {
                const matching = projects.filter((project) => project.categorySlug === item.slug);
                const image = matching.find((project) => project.photoUrls?.[0])?.photoUrls?.[0];
                return (
                  <Link key={item.id} href={`/katalog/${item.slug}`} className={styles.categoryCard}>
                    {image && <Image src={image} alt="" width={560} height={340} unoptimized />}
                    <div className={styles.categoryCaption}>
                      <span className={styles.categoryGlyph}><CatalogIcon name="grid" /></span>
                      <div><h2>{item.title}</h2><p>Проєктів: {matching.length}</p></div>
                      <span className={styles.cardArrow}><CatalogIcon name="arrow" /></span>
                    </div>
                  </Link>
                );
              })}
              <aside className={styles.consultation}>
                <CatalogIcon name="measure" />
                <h2>Не знаєте, з чого почати?</h2>
                <p>Допоможемо підібрати рішення під ваш простір і бюджет.</p>
                <Link href="/rozrahunok" className={styles.cta}>Замовити розрахунок <CatalogIcon name="arrow" /></Link>
              </aside>
            </section>
          )}

          <section aria-labelledby="catalog-projects-heading" className={styles.projects}>
            <div className={styles.projectsHeading}>
              <h2 id="catalog-projects-heading">Виконані проєкти</h2>
              <span role="status">Проєктів: {results.length}</span>
            </div>
            {results.length ? (
              <div className={projectClass}>
                {results.map((project) => (
                  <ProjectCard key={project.slug} href={`/portfolio/${project.slug}`}
                    label={project.coverLabel} title={project.title || project.coverLabel}
                    photoUrl={project.photoUrls?.[0]} photoHeight={listView ? 105 : 220} />
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <strong>{search || materials.length ? "За цими фільтрами нічого не знайдено." : "Поки що немає опублікованих проєктів."}</strong>
                <Link href="/rozrahunok" className={styles.cta}>Замовити розрахунок</Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
