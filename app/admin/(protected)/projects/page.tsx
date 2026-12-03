import { ProjectsList } from "@/components/admin/ProjectsList";

import styles from "../../admin.module.css";

export default function AdminProjectsPage() {
  return (
    <main className={styles.page}>
      <div className={`card ${styles.panel} ${styles.projectsPanel}`}>
        <div className={styles.eyebrow}>ViraMebel</div>
        <h1 className={styles.title}>Проєкти</h1>
        <p className={styles.description}>
          Тут зібрані меблеві проєкти, які відображаються в каталозі сайту.
        </p>
        <ProjectsList />
      </div>
    </main>
  );
}
