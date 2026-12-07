import { projects as fallbackProjects, type Project } from "@/data/projects";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { projectPhotoUrl } from "./projectPhotos";

type SupabaseProject = {
  id: string;
  slug: string;
  title: string;
  category_id: string;
  subcategory_id: string | null;
  cover_label: string;
  gallery_labels: string[];
  photo_paths: string[];
  material: string | null;
  description: string | null;
  categories: { slug: string } | { slug: string }[] | null;
  subcategories: { slug: string } | { slug: string }[] | null;
};

function getRelationSlug(
  relation: { slug: string } | { slug: string }[] | null,
) {
  return Array.isArray(relation) ? relation[0]?.slug : relation?.slug;
}

export async function getCatalogProjects(): Promise<Project[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select(
        "id, slug, title, category_id, subcategory_id, cover_label, gallery_labels, photo_paths, material, description, categories(slug), subcategories(slug)",
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase projects query failed:", error);
      return fallbackProjects;
    }

    return (data as SupabaseProject[]).map((project) => ({
      id: project.id,
      slug: project.slug,
      title: project.title || undefined,
      categorySlug: getRelationSlug(project.categories) ?? "",
      subSlug: getRelationSlug(project.subcategories),
      coverLabel: project.cover_label,
      galleryLabels: project.gallery_labels ?? [],
      photoUrls: project.photo_paths?.map(projectPhotoUrl),
      material: project.material ?? undefined,
      description: project.description ?? undefined,
    }));
  } catch (error) {
    console.error("Supabase projects setup failed:", error);
    return fallbackProjects;
  }
}
