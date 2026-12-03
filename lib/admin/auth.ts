import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";

export async function getAdminContext() {
  const supabase = await createSupabaseAuthServerClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return { supabase, user: null, isAdmin: false };
  }

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  return {
    supabase,
    user: userData.user,
    isAdmin: !error && Boolean(admin),
  };
}
