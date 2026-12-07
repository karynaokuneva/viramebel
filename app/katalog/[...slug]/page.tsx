import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { categories as fallbackCategories, type Category } from "@/data/categories";
import { getCatalogCategories } from "@/lib/catalog/getCategories";
import { getCatalogProjects } from "@/lib/catalog/getProjects";
import { CatalogBrowser } from "../CatalogBrowser";

type PageProps = { params: Promise<{ slug: string[] }> };

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return fallbackCategories.flatMap((category) => [
    { slug: [category.slug] },
    ...(category.sub ?? []).map((subcategory) => ({ slug: [category.slug, subcategory.slug] })),
  ]);
}

function findCategory(categories: Category[], slug: string[]) {
  const [categorySlug, subcategorySlug] = slug;
  const category = categories.find((item) => item.slug === categorySlug);
  const subcategory = category?.sub?.find((item) => item.slug === subcategorySlug);
  return { category, subcategory, valid: Boolean(category && slug.length <= 2 && (!subcategorySlug || subcategory)) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const [{ slug }, categories] = await Promise.all([params, getCatalogCategories()]);
  const { category, subcategory, valid } = findCategory(categories, slug);

  if (!valid || !category) return { title: "Каталог робіт | ViraMebel" };

  return subcategory
    ? {
        title: `${subcategory.title} — ${category.title} | ViraMebel`,
        description: `Приклади робіт: ${subcategory.title} (${category.title}).`,
      }
    : {
        title: `${category.title} на замовлення — портфоліо | ViraMebel`,
        description: `Приклади робіт у категорії «${category.title}».`,
      };
}

export default async function CategoryPage({ params }: PageProps) {
  const [{ slug }, categories, projects] = await Promise.all([
    params, getCatalogCategories(), getCatalogProjects(),
  ]);
  const { category, subcategory, valid } = findCategory(categories, slug);
  if (!valid) notFound();

  return <CatalogBrowser key={slug.join("/")} categories={categories}
    projects={projects} category={category} subcategory={subcategory} />;
}
