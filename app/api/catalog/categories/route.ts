import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, slug, title, subcategories(id, slug, title)")
      .eq("is_active", true)
      .order("title");

    if (error) {
      console.error("Supabase categories query failed:", error);
      return NextResponse.json(
        { error: "Не вдалося завантажити категорії." },
        { status: 500 },
      );
    }

    return NextResponse.json({ categories: data ?? [] });
  } catch (error) {
    console.error("Supabase client setup failed:", error);
    return NextResponse.json(
      { error: "Сервіс тимчасово недоступний." },
      { status: 500 },
    );
  }
}
