import Link from "next/link";
import styles from "../admin.module.css";

export default function AdminPage() {
  return (
    <main className={styles.page}>
      <div className={`card ${styles.panel}`}>
        <div className={styles.eyebrow}>ViraMebel</div>
        <h1 className={styles.title}>Адмінпанель</h1>
        <p className={styles.description}>
          Авторизація працює. Наступним етапом підключимо список заявок.
        </p>
        <Link className={styles.link} href="/">
          Повернутися на сайт
        </Link>
        <Link className={styles.link} href="/admin/projects">
          Переглянути проєкти
        </Link>
      </div>
    </main>
  );
}
