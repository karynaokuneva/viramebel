import type { ComponentProps } from "react";

const paths = {
  projects: "M3 4h18v16H3z M3 16l5-5 4 4 4-5 5 6 M8 8h.01",
  leads: "M3 5h18v14H3z M3 6l9 7 9-7",
  external: "M13 4h7v7 M20 4l-9 9 M17 13v7H4V7h7",
  logout: "M10 4H4v16h6 M9 12h11 M16 8l4 4-4 4",
  search: "M17 17l4 4 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
  grid: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
  list: "M8 5h12 M8 12h12 M8 19h12 M4 5h.01 M4 12h.01 M4 19h.01",
  plus: "M12 5v14 M5 12h14",
  folder: "M3 6h7l2 3h9v10H3z",
  view: "M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  edit: "m4 20 4-1L20 7l-3-3L5 16z M14 7l3 3",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 10v7 M14 10v7",
  publish: "m3 11 18-7-7 17-3-8-8-2z M11 13l10-9",
  back: "M20 12H4 M10 6l-6 6 6 6",
} as const;

export function AdminIcon({ name, ...props }: ComponentProps<"svg"> & { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}
