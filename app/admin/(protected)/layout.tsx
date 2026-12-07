import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/AdminShell";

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

  return <AdminShell>{children}</AdminShell>;
}
