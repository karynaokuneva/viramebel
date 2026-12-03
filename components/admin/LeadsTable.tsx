"use client";

import { useEffect, useState } from "react";
import styles from "../../app/admin/admin.module.css";

type Lead = {
  id: string;
  name: string;
  phone_or_email: string;
  messengers: string[];
  material: string | null;
  layout: string | null;
  size: string | null;
  message: string | null;
  attachment_name: string | null;
  attachment_size: number | null;
  attachment_url: string | null;
  created_at: string;
  status: string;
};

const STATUS_OPTIONS = [
  { value: "new", label: "Нова" },
  { value: "in_progress", label: "У роботі" },
  { value: "completed", label: "Завершена" },
];

function formatFileSize(size: number | null) {
  if (!size) return "";
  return `${(size / 1024 / 1024).toFixed(1)} МБ`;
}

export function LeadsTable() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/leads")
      .then(async (response) => {
        const result = (await response.json()) as {
          leads?: Lead[];
          error?: string;
        };

        if (!response.ok) {
          throw new Error(result.error ?? "Не вдалося завантажити заявки.");
        }

        setLeads(result.leads ?? []);
      })
      .catch((requestError) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Не вдалося завантажити заявки.",
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <p className={styles.muted}>Завантаження заявок...</p>;
  }

  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  if (leads.length === 0) {
    return <p className={styles.muted}>Поки що немає заявок.</p>;
  }

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);

    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "Не вдалося оновити статус.");
      }

      setLeads((currentLeads) =>
        currentLeads.map((lead) =>
          lead.id === id ? { ...lead, status } : lead,
        ),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Не вдалося оновити статус.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className={styles.leadsList}>
      {leads.map((lead) => (
        <article className={styles.leadItem} key={lead.id}>
          <div className={styles.leadHeader}>
            <div>
              <h2 className={styles.leadName}>{lead.name}</h2>
              <div className={styles.muted}>{lead.phone_or_email}</div>
            </div>
            <time className={styles.muted} dateTime={lead.created_at}>
              {new Intl.DateTimeFormat("uk-UA", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(lead.created_at))}
            </time>
          </div>

          <label className={styles.statusControl}>
            Статус
            <select
              className={styles.statusSelect}
              value={lead.status}
              disabled={updatingId === lead.id}
              onChange={(event) => updateStatus(lead.id, event.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.leadDetails}>
            {lead.material ? <span>Матеріал: {lead.material}</span> : null}
            {lead.layout ? <span>Розташування: {lead.layout}</span> : null}
            {lead.size ? <span>Розмір: {lead.size}</span> : null}
            {lead.messengers.length > 0 ? (
              <span>Месенджери: {lead.messengers.join(", ")}</span>
            ) : null}
          </div>

          {lead.message ? <p className={styles.leadMessage}>{lead.message}</p> : null}

          {lead.attachment_url && lead.attachment_name ? (
            <a
              className={styles.attachment}
              href={lead.attachment_url}
              target="_blank"
              rel="noreferrer"
            >
              Відкрити файл: {lead.attachment_name} ({formatFileSize(lead.attachment_size)})
            </a>
          ) : null}
        </article>
      ))}
    </div>
  );
}
