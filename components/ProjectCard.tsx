import Link from "next/link";
import { PlaceholderImage } from "@/components/PlaceholderImage";
import styles from "./ProjectCard.module.css";

type Props = {
  href: string;
  label: string;
  title?: string;
  photoUrl?: string;
  photoHeight?: number;
};

export function ProjectCard({ href, label, title, photoUrl, photoHeight = 220 }: Props) {
  return (
    <Link href={href} className={styles.card}>
      <PlaceholderImage label={label} height={photoHeight} src={photoUrl} />
      {title ? <div className={styles.title}>{title}</div> : null}
    </Link>
  );
}
