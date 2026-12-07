import { LeadsTable } from "@/components/admin/LeadsTable";
import styles from "../../admin.module.css";

export default function AdminLeadsPage() {
  return (
    <main className={styles.adminMain}>
      <div className={styles.workspaceHeading}>
        <div>
          <h1 className={styles.workspaceTitle}>Заявки</h1>
          <p>Заявки з форми розрахунку та контактної форми.</p>
        </div>
      </div>
      <LeadsTable />
    </main>
  );
}
