"use client";

import Image from "next/image";
import { useRef, useState, type TouchEvent } from "react";

import styles from "./ProjectGallery.module.css";

export function ProjectGallery({ photos, title }: { photos: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const hasMultiple = photos.length > 1;

  function move(direction: number) {
    setActive((current) => (current + direction + photos.length) % photos.length);
  }

  function open(index: number) {
    setActive(index);
    dialog.current?.showModal();
  }

  function swipe(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || !hasMultiple || event.touches.length || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
  }

  function photo(index: number, className: string) {
    return (
      <Image src={photos[index]} alt={`${title} — фото ${index + 1}`}
        width={1200} height={900} unoptimized draggable={false} className={className} />
    );
  }

  return (
    <>
      <button type="button" className={styles.preview}
        aria-label="Збільшити обкладинку" aria-haspopup="dialog" onClick={() => open(0)}>
        {photo(0, styles.coverImage)}
        <span className={styles.zoom} aria-hidden="true">⤢</span>
      </button>
      {hasMultiple && (
        <div className={styles.thumbnails}>
          {photos.slice(1).map((src, index) => (
            <button type="button" key={src} className={styles.preview} aria-haspopup="dialog"
              aria-label={`Збільшити фото ${index + 2}`} onClick={() => open(index + 1)}>
              {photo(index + 1, styles.thumbnailImage)}
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} className={styles.dialog} aria-label={`Фотографії проєкту «${title}»`}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (!hasMultiple || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}>
        <div className={styles.viewer}>
          <div className={styles.toolbar}>
            {hasMultiple && <span role="status">{active + 1} / {photos.length}</span>}
            <button type="button" className={styles.control} aria-label="Закрити перегляд"
              onClick={() => dialog.current?.close()}>×</button>
          </div>
          <div className={styles.stage}
            onTouchStart={(event) => {
              const touch = event.touches[0];
              touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
            }}
            onTouchCancel={() => { touchStart.current = null; }}
            onTouchEnd={swipe}>
            {photo(active, styles.fullImage)}
          </div>
          {hasMultiple && (
            <div className={styles.navigation}>
              <button type="button" className={styles.control} aria-label="Попереднє фото"
                onClick={() => move(-1)}>‹</button>
              <button type="button" className={styles.control} aria-label="Наступне фото"
                onClick={() => move(1)}>›</button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
