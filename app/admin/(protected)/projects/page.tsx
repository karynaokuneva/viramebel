import { ProjectsList } from "@/components/admin/ProjectsList";

import styles from "../../admin.module.css";

export default function AdminProjectsPage() {
  return (
    <main className={styles.adminMain}><ProjectsList /></main>
  );
}
