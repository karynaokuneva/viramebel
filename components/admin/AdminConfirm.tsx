"use client";

import { useEffect, useRef } from "react";
import styles from "../../app/admin/admin.module.css";
import { AdminIcon } from "./AdminIcon";

export function AdminConfirm({ title, message, action, danger, onCancel, onConfirm }: {
  title: string;
  message: string;
  action: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className={styles.adminDialog} aria-labelledby="admin-confirm-title"
      aria-describedby="admin-confirm-message"
      onCancel={(event) => { event.preventDefault(); onCancel(); }}>
      <div className={danger ? styles.confirmDanger : styles.confirmIcon}>
        <AdminIcon name={danger ? "trash" : "publish"} width="22" height="22" />
      </div>
      <h2 id="admin-confirm-title">{title}</h2>
      <p id="admin-confirm-message">{message}</p>
      <div className={styles.editorActions}>
        <button type="button" className={styles.actionButton} onClick={onCancel}>Скасувати</button>
        <button type="button" className={danger ? styles.dangerButton : styles.primaryButton}
          onClick={onConfirm}>{action}</button>
      </div>
    </dialog>
  );
}
