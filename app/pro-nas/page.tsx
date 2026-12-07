import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import kitchenPhoto from "@/public/hero.jpg";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "Про ViraMebel | Виготовлення меблів на замовлення в Одесі",
  description:
    "Дізнайтеся більше про підхід ViraMebel до проєктування, виготовлення та монтажу меблів на замовлення.",
};

const icons = {
  home: "m3 11 9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6",
  measure: "M3 16 16 3l5 5L8 21z M7 12l2 2m2-6 2 2m2-6 2 2",
  design: "M3 4h18v13H3z M9 21h6m-3-4v4 M7 13l3-4 3 2 3-4",
  cabinet: "M4 3h16v18H4z M12 3v18 M8 10v4m8-4v4",
  delivery: "M2 5h12v12H2z M14 9h4l4 4v4h-8 M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  layers: "m2 8 10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5",
  tools: "M14 4a5 5 0 0 0-5.8 6.4L3 15.6l5.4 5.4 5.2-5.2A5 5 0 0 0 20 10l-3.1 3.1-3-3L17 7z",
  shield: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z M9 12l2 2 4-4",
  check: "m5 12 4 4 10-10",
  calendar: "M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M8 15l3 3 5-5",
  arrow: "M4 12h15m-6-6 6 6-6 6",
} as const;

function AboutIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

const stages = [
  { icon: "measure", label: "Замір" },
  { icon: "design", label: "Проєкт" },
  { icon: "cabinet", label: "Виготовлення" },
  { icon: "delivery", label: "Монтаж" },
] as const;

const advantages = [
  { icon: "measure", title: "Індивідуальні розміри", text: "Виготовляємо меблі під ваш простір і планування." },
  { icon: "layers", title: "Якісні матеріали", text: "Працюємо з перевіреними постачальниками матеріалів та фурнітури." },
  { icon: "tools", title: "Акуратний монтаж", text: "Дотримуємося узгоджених термінів і підтримуємо чистоту під час встановлення." },
  { icon: "shield", title: "Гарантія та підтримка", text: "Залишаємося на зв’язку після завершення проєкту." },
] as const;

const priceFactors = [
  "Матеріали корпусу та фасадів, зокрема ЛДСП, МДФ і тип оздоблення.",
  "Фурнітура: напрямні, доводчики та підйомні механізми.",
  "Складність конструкції та кількість модулів.",
  "Обсяг робіт і погоджені терміни виготовлення та монтажу.",
];

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <nav className={styles.breadcrumbs} aria-label="Навігаційний шлях">
              <Link href="/"><AboutIcon name="home" /> Головна</Link>
              <span aria-hidden="true">›</span><span aria-current="page">Про нас</span>
            </nav>
            <h1 id="about-title">Про нас</h1>
            <p className={styles.lead}>ViraMebel — меблі на замовлення в Одесі та області. Працюємо під ваші розміри, від заміру до монтажу.</p>
            <h2 className={styles.markedHeading}>Хто ми</h2>
            <p>Виготовляємо кухні, шафи-купе та гардеробні. Підбираємо матеріали й фурнітуру під ваш бюджет, готуємо проєкт, доставляємо та встановлюємо меблі.</p>
            <p>Погоджуємо рішення й терміни заздалегідь і тримаємо вас у курсі на кожному етапі.</p>
            <ul className={styles.stages} aria-label="Етапи роботи">
              {stages.map(({ icon, label }) => <li key={icon}><AboutIcon name={icon} />{label}</li>)}
            </ul>
          </div>
          <div className={styles.heroImage}>
            <Image src={kitchenPhoto} alt="Кухня з зеленими фасадами та дерев’яним островом"
              preload sizes="(max-width: 720px) calc(100vw - 32px), (max-width: 1180px) 44vw, 540px" />
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <section aria-labelledby="advantages-title">
          <h2 id="advantages-title" className={styles.markedHeading}>Наші переваги</h2>
          <ul className={styles.cards}>
            {advantages.map(({ icon, title, text }) => (
              <li key={icon}>
                <span className={styles.iconBox}><AboutIcon name={icon} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.policy} aria-labelledby="price-title">
          <div className={styles.policyCopy}>
            <h2 id="price-title" className={styles.markedHeading}>Цінова політика</h2>
            <ul>{priceFactors.map((factor) => <li key={factor}><AboutIcon name="check" /><span>{factor}</span></li>)}</ul>
          </div>
          <div className={styles.materialsImage} aria-hidden="true"><div /></div>
        </section>

        <section className={styles.contact} aria-labelledby="about-contact">
          <span className={styles.contactIcon}><AboutIcon name="calendar" /></span>
          <div>
            <h2 id="about-contact">Обговоримо ваш проєкт?</h2>
            <p>Залиште заявку — підберемо рішення під ваші побажання, бюджет і простір.</p>
          </div>
          <Link href="/rozrahunok" className={styles.cta}>Замовити розрахунок <AboutIcon name="arrow" /></Link>
        </section>
      </div>
    </main>
  );
}
