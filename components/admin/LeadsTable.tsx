"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import styles from "./LeadsTable.module.css";
import { AdminIcon } from "./AdminIcon";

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
  attachment_type: string | null;
  attachment_size: number | null;
  attachment_url: string | null;
  created_at: string;
  status: string;
};

const STATUSES = [
  { value: "new", label: "Нова" },
  { value: "in_progress", label: "У роботі" },
  { value: "completed", label: "Завершена" },
];

const FILTERS = [
  { value: "all", label: "Усі" },
  { value: "new", label: "Нові" },
  { value: "in_progress", label: "У роботі" },
  { value: "completed", label: "Архів" },
] as const;

const dateFormat = new Intl.DateTimeFormat("uk-UA", { dateStyle: "medium", timeStyle: "short" });

function LeadStatus({ value }: { value: string }) {
  return (
    <span className={styles.status} data-status={value}>
      {STATUSES.find((status) => status.value === value)?.label ?? "Статус невідомий"}
    </span>
  );
}

export function LeadsTable() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const detailsHeading = useRef<HTMLHeadingElement>(null);
  const activeCard = useRef<HTMLButtonElement>(null);
  const visible = leads?.filter((lead) => filter === "all" || lead.status === filter) ?? [];
  const opened = visible.find((lead) => lead.id === selectedId);
  const selected = opened ?? visible[0];

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/admin/leads", { signal: controller.signal });
        const result = await response.json() as { leads?: Lead[]; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Не вдалося завантажити заявки.");
        setLeads(result.leads ?? []);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error instanceof Error ? error.message : "Не вдалося завантажити заявки.");
        }
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  function showLead(id: string) {
    setSelectedId(id);
    setStatusError("");
    setNotice("");
  }

  useEffect(() => {
    if (selectedId) detailsHeading.current?.focus();
  }, [selectedId]);

  function returnToList() {
    const card = activeCard.current;
    setSelectedId(null);
    requestAnimationFrame(() => card?.focus());
  }

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    setStatusError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Не вдалося оновити статус.");
      setLeads((current) => current?.map((lead) => lead.id === id ? { ...lead, status } : lead) ?? []);
      setNotice("Статус оновлено.");
    } catch (error) {
      setStatusError(error instanceof Error ? error.message : "Не вдалося оновити статус.");
    } finally {
      setUpdatingId(null);
    }
  }

  if (loadError) return <p className={styles.error} role="alert">{loadError}</p>;
  if (!leads) return <p role="status">Завантаження заявок…</p>;
  if (!leads.length) return <p className={styles.empty}>Поки що немає заявок.</p>;

  const specifications = selected ? [
    { label: "Матеріал", value: selected.material },
    { label: "Розташування", value: selected.layout },
    { label: "Розмір", value: selected.size },
  ].filter(({ value }) => Boolean(value)) : [];
  const attachmentUrl = selected?.attachment_url;
  const attachmentName = selected?.attachment_name;
  const isImage = selected?.attachment_type?.startsWith("image/");

  return (
    <div className={styles.workspace} data-detail-open={Boolean(opened)}>
      <section className={styles.inbox} aria-label="Список заявок">
        <div className={styles.inboxHeading}><h2>Список заявок</h2><span>{visible.length}</span></div>
        <div className={styles.filters} role="group" aria-label="Фільтр за статусом">
          {FILTERS.map(({ value, label }) => (
            <button type="button" key={value} aria-pressed={filter === value} onClick={() => {
              setFilter(value);
              setSelectedId(null);
              setStatusError("");
              setNotice("");
            }}>{label}</button>
          ))}
        </div>
        {!visible.length && <p className={styles.empty}>У цьому розділі поки немає заявок.</p>}
        <ul className={styles.queue}>
          {visible.map((lead) => (
            <li key={lead.id}>
              <button type="button" className={styles.queueItem} aria-pressed={selected?.id === lead.id}
                ref={selectedId === lead.id ? activeCard : undefined} onClick={() => showLead(lead.id)}>
                <span className={styles.queueTop}>
                  <strong>{lead.name}</strong>
                  <LeadStatus value={lead.status} />
                </span>
                <time dateTime={lead.created_at}>{dateFormat.format(new Date(lead.created_at))}</time>
                <span className={styles.summary}>{lead.message || lead.phone_or_email}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {selected && <article className={styles.details}>
        <button type="button" className={styles.mobileBack} onClick={returnToList}>
          <AdminIcon name="back" /> До списку заявок
        </button>
        <header className={styles.detailHeader}>
          <div>
            <h2 tabIndex={-1} ref={detailsHeading}>{selected.name}</h2>
            <time dateTime={selected.created_at}>{dateFormat.format(new Date(selected.created_at))}</time>
          </div>
          <label className={styles.statusField}>
            Статус заявки
            <select value={selected.status} disabled={updatingId !== null} data-status={selected.status}
              onChange={(event) => void updateStatus(selected.id, event.target.value)}>
              {!STATUSES.some((option) => option.value === selected.status) && (
                <option value={selected.status} disabled>Статус невідомий</option>
              )}
              {STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        </header>
        {statusError && <p className={styles.error} role="alert">{statusError}</p>}
        {notice && <p className={styles.saved} role="status">{notice}</p>}

        <div className={styles.detailColumns}>
          <section className={styles.contact}>
            <h3><AdminIcon name="leads" /> Дані клієнта</h3>
            <dl>
              <dt>Ім’я</dt><dd>{selected.name}</dd>
              <dt>Телефон або email</dt><dd>{selected.phone_or_email}</dd>
              {selected.messengers?.length > 0 && (
                <>
                  <dt>Зручний зв’язок</dt>
                  <dd className={styles.messengers}>{selected.messengers.map((name, index) => (
                    <span key={`${name}-${index}`}>{name}</span>
                  ))}</dd>
                </>
              )}
            </dl>
          </section>
          {specifications.length > 0 && (
            <section className={styles.specs}>
              <h3><AdminIcon name="list" /> Деталі замовлення</h3>
              <dl>{specifications.map(({ label, value }) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}</dl>
            </section>
          )}
        </div>

        {selected.message && (
          <section className={styles.detailSection}>
            <h3>Повідомлення</h3>
            <p className={styles.message}>{selected.message}</p>
          </section>
        )}
        {attachmentUrl && attachmentName && (
          <section className={styles.detailSection}>
            <h3>Вкладення</h3>
            <a className={styles.attachment} href={attachmentUrl} target="_blank" rel="noreferrer">
              {isImage && <Image src={attachmentUrl} alt="" width={320} height={180} unoptimized />}
              <div><strong>{attachmentName}</strong>
                {selected.attachment_size ? <small>{(selected.attachment_size / 1024 / 1024).toFixed(1)} МБ</small> : null}
              </div>
              <AdminIcon name="external" />
            </a>
          </section>
        )}
      </article>}
    </div>
  );
}
