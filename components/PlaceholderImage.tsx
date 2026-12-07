import Image from "next/image";
import styles from "./PlaceholderImage.module.css";

type Props = {
  label?: string;
  height?: number;
  src?: string;
};

export function PlaceholderImage({
  label = "Фото проєкту",
  height = 260,
  src,
}: Props) {
  if (src) {
    return (
      <Image src={src} alt={label} width={960} height={height} unoptimized
        style={{ display: "block", width: "100%", height, objectFit: "contain" }} />
    );
  }

  return (
    <div className={styles.box} style={{ height }}>
      <div className={styles.inner}>
        <div className={styles.icon} aria-hidden="true">
          ▦
        </div>
        <div className={styles.text}>{label}</div>
      </div>
    </div>
  );
}
