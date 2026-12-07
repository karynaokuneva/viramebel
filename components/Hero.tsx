import Image from "next/image";
import Link from "next/link";

import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.kicker}>Меблі на замовлення в Одесі</p>
          <h1 id="home-title">Індивідуальні меблеві рішення для вашого простору</h1>
          <p className={styles.description}>
            Проєктуємо, виготовляємо та встановлюємо меблі за вашими розмірами для квартир, будинків та офісів.
          </p>
          <div className={styles.actions}>
            <Link href="/rozrahunok" className={styles.primary}>Замовити розрахунок <span aria-hidden="true">→</span></Link>
            <Link href="#projects" className={styles.secondary}>Наші проєкти</Link>
          </div>
        </div>
        <div className={styles.photo}>
          <Image src="/hero.jpg" alt="Кухня з зеленими фасадами та дерев’яним островом"
            fill sizes="(max-width: 720px) 100vw, 56vw" preload />
        </div>
      </div>
    </section>
  );
}
