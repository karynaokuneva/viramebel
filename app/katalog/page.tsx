import type { Metadata } from "next";

import { getCatalogCategories } from "@/lib/catalog/getCategories";
import { getCatalogProjects } from "@/lib/catalog/getProjects";
import { CatalogBrowser } from "./CatalogBrowser";

export const metadata: Metadata = {
  title: "Каталог меблів на замовлення в Одесі | ViraMebel",
  description:
    "Перегляньте приклади кухонь, шаф, гардеробних, віталень та інших меблів на замовлення від ViraMebel.",
};

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const [categories, projects] = await Promise.all([getCatalogCategories(), getCatalogProjects()]);
  return <CatalogBrowser categories={categories} projects={projects} />;
}
