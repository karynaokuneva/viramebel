import { LoginForm } from "@/components/admin/LoginForm";
import styles from "../admin.module.css";

export const metadata = {
  title: "Вхід до адмінпанелі | ViraMebel",
};

export default function AdminLoginPage() {
  return (
    <main className={styles.page}>
      <div className={`card ${styles.authCard}`}>
        <div className={styles.eyebrow}>ViraMebel</div>
        <h1 className={styles.title}>Вхід до адмінпанелі</h1>
        <p className={styles.description}>
          Увійдіть, щоб переглядати заявки та керувати контентом сайту.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
