"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import styles from "../../app/admin/admin.module.css";
import { AdminIcon } from "./AdminIcon";

const navigation = [
  { href: "/admin/projects", title: "Проєкти", icon: "projects" },
  { href: "/admin/leads", title: "Заявки", icon: "leads" },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setLeaving(true);
    setError("");
    try {
      const { error: signOutError } = await createSupabaseBrowserClient().auth.signOut({ scope: "local" });
      if (signOutError) throw signOutError;
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setError("Не вдалося вийти. Спробуйте ще раз.");
      setLeaving(false);
    }
  }

  return (
    <div className={styles.adminShell}>
      <header className={styles.adminTopbar}>
        <Link href="/admin/projects" className={styles.adminBrand}>ViraMebel</Link>
        <div className={styles.adminIdentity}><span aria-hidden="true">VM</span> Адміністратор</div>
      </header>
      <div className={styles.adminWorkspace}>
        <aside className={styles.adminSidebar}>
          <nav aria-label="Адмінпанель" className={styles.adminNav}>
            {navigation.map(({ href, title, icon }) => (
              <Link href={href} key={href} aria-current={pathname === href ? "page" : undefined}>
                <AdminIcon name={icon} />{title}
              </Link>
            ))}
          </nav>
          <div className={styles.adminSidebarFooter}>
            <Link href="/"><AdminIcon name="external" />На сайт</Link>
            <button type="button" disabled={leaving} onClick={() => void signOut()}>
              <AdminIcon name="logout" />Вийти
            </button>
            {error && <p className={styles.error} role="alert">{error}</p>}
          </div>
        </aside>
        {children}
      </div>
    </div>
  );
}
