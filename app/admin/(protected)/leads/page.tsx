import { LeadsTable } from "@/components/admin/LeadsTable";
import styles from "../../admin.module.css";

export default function AdminLeadsPage() {
  return (
    <main className={styles.page}>
      <div className={`card ${styles.panel} ${styles.leadsPanel}`}>
        <div className={styles.eyebrow}>ViraMebel</div>
        <h1 className={styles.title}>Заявки</h1>
        <p className={styles.description}>
          Тут будуть зібрані заявки з форми розрахунку та контактної форми.
        </p>
        <LeadsTable />
      </div>
    </main>
  );
}
