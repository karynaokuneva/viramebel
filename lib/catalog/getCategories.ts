import { categories as fallbackCategories, type Category } from "@/data/categories";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type SupabaseCategory = {
  id: string;
  slug: string;
  title: string;
  subcategories: {
    id: string;
    slug: string;
    title: string;
  }[];
};

export async function getCatalogCategories(): Promise<Category[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, slug, title, subcategories(id, slug, title)")
      .eq("is_active", true)
      .order("title");

    if (error) {
      console.error("Supabase categories query failed:", error);
      return fallbackCategories;
    }

    return (data as SupabaseCategory[]).map((category) => ({
      id: category.id,
      slug: category.slug,
      title: category.title,
      sub: category.subcategories.map((subcategory) => ({
        slug: subcategory.slug,
        title: subcategory.title,
      })),
    }));
  } catch (error) {
    console.error("Supabase categories setup failed:", error);
    return fallbackCategories;
  }
}
