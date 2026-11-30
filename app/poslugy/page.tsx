import Link from "next/link";
import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";

import styles from "./services.module.css";

export const metadata: Metadata = {
  title: "Послуги з виготовлення меблів в Одесі | ViraMebel",
  description:
    "Заміри, проєктування, підбір матеріалів, виготовлення, доставка та монтаж меблів на замовлення в Одесі й області.",
};

const services = [
  {
    title: "Заміри приміщення",
    text: "Допомагаємо визначити точні розміри та врахувати розташування комунікацій, техніки й інших елементів.",
  },
  {
    title: "Проєктування меблів",
    text: "Розробляємо індивідуальне рішення на основі планування, стилю інтер’єру та ваших побажань.",
  },
  {
    title: "Підбір матеріалів",
    text: "Порівнюємо варіанти фасадів, корпусу та фурнітури, щоб знайти практичне рішення для вашого бюджету.",
  },
  {
    title: "Виготовлення",
    text: "Виготовляємо кухні, шафи, гардеробні та інші меблі за погодженим проєктом і розмірами.",
  },
  {
    title: "Доставка та монтаж",
    text: "Доставляємо готові меблі та встановлюємо їх на об’єкті, перевіряючи результат разом із клієнтом.",
  },
];

export default function ServicesPage() {
  return (
    <main>
      <PageHeader
        title="Послуги"
        subtitle="Повний супровід замовлення меблів — від першої ідеї та заміру до виготовлення й монтажу."
      />

      <section className={styles.section}>
        <div className="container">
          <div className={styles.intro}>
            <h2>Меблі, спроєктовані під ваш простір</h2>
            <p>
              Ми працюємо з індивідуальними замовленнями для квартир, приватних будинків,
              офісів та інших приміщень в Одесі й області. Ви можете прийти з готовим ескізом,
              фотографією або лише загальною ідеєю — допоможемо перетворити її на зрозумілий проєкт.
            </p>
          </div>

          <div className={styles.grid}>
            {services.map((service, index) => (
              <article key={service.title} className={`card ${styles.card}`}>
                <span className={styles.number}>0{index + 1}</span>
                <h2>{service.title}</h2>
                <p>{service.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sectionAlt}>
        <div className="container">
          <div className={styles.process}>
            <div>
              <h2>Що потрібно для попереднього розрахунку</h2>
              <p>
                Розкажіть, які меблі вам потрібні, де вони будуть встановлені та які маєте побажання.
                Якщо точних розмірів ще немає, це не проблема — їх можна уточнити під час заміру.
              </p>
            </div>
            <ul>
              <li>тип меблів або бажаний результат;</li>
              <li>орієнтовні розміри чи фото приміщення;</li>
              <li>побажання щодо матеріалів і стилю;</li>
              <li>зручний спосіб зв’язку.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className="container">
          <h2>Готові обговорити ваш проєкт?</h2>
          <p>Залиште заявку — ми уточнимо деталі та підкажемо наступний крок.</p>
          <Link href="/rozrahunok" className={styles.cta}>Замовити розрахунок</Link>
        </div>
      </section>
    </main>
  );
}
