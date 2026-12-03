import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin/auth";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { user, isAdmin } = await getAdminContext();

  if (!user) {
    redirect("/admin/login");
  }

  if (!isAdmin) {
    redirect("/admin/login?error=not-authorized");
  }

  return children;
}
