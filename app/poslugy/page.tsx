import Link from "next/link";
import type { Metadata } from "next";

import styles from "./services.module.css";

export const metadata: Metadata = {
  title: "Послуги з виготовлення меблів в Одесі | ViraMebel",
  description:
    "Заміри, проєктування, підбір матеріалів, виготовлення, доставка та монтаж меблів на замовлення в Одесі й області.",
};

const icons = {
  home: "m3 11 9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6",
  measure: "M3 16 16 3l5 5L8 21z M7 12l2 2m2-6 2 2m2-6 2 2",
  design: "M3 4h18v13H3z M9 21h6m-3-4v4 M7 13l3-4 3 2 3-4",
  layers: "m2 8 10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5",
  tools: "M14 4a5 5 0 0 0-5.8 6.4L3 15.6l5.4 5.4 5.2-5.2A5 5 0 0 0 20 10l-3.1 3.1-3-3L17 7z",
  delivery: "M2 5h12v12H2z M14 9h4l4 4v4h-8 M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  cabinet: "M4 3h16v18H4z M12 3v18 M8 10v4m8-4v4",
  picture: "M3 4h18v16H3z M3 16l5-5 4 4 4-5 5 6 M8 8h.01",
  calendar: "M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M8 15l3 3 5-5",
  arrow: "M4 12h15m-6-6 6 6-6 6",
} as const;

function ServiceIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

const services = [
  {
    icon: "measure",
    title: "Заміри приміщення",
    text: "Виїжджаємо на об’єкт, фіксуємо розміри та враховуємо особливості приміщення.",
    details: "Узгоджуємо час візиту. Під час заміру перевіряємо ніші, комунікації та місце для техніки, щоб врахувати їх у проєкті.",
  },
  {
    icon: "design",
    title: "Проєктування меблів",
    text: "Розробляємо рішення під ваше планування, стиль і бюджет.",
    details: "Можна показати ескіз або фото. Разом погоджуємо вигляд, розміри та наповнення меблів перед виробництвом.",
  },
  {
    icon: "layers",
    title: "Підбір матеріалів",
    text: "Допомагаємо обрати фасади, корпусні матеріали, стільницю та фурнітуру.",
    details: "Порівнюємо зразки за виглядом, умовами використання й вартістю. Пропонуємо варіанти, які підходять для вашого приміщення.",
  },
  {
    icon: "tools",
    title: "Виготовлення",
    text: "Виготовляємо кухні, шафи, гардеробні та інші меблі за погодженим проєктом.",
    details: "На виробництві перевіряємо розміри деталей, обробку крайок і відповідність погодженому проєкту.",
  },
  {
    icon: "delivery",
    title: "Доставка та монтаж",
    text: "Привозимо готові меблі в Одесі й області та встановлюємо їх на об’єкті.",
    details: "Домовляємося про час доставки, збираємо меблі, регулюємо фасади й перевіряємо роботу фурнітури разом із вами.",
  },
] as const;

const estimateItems = [
  { icon: "cabinet", text: "Тип меблів або бажаний результат" },
  { icon: "measure", text: "Орієнтовні розміри або фото приміщення" },
  { icon: "picture", text: "Побажання щодо матеріалів і стилю" },
] as const;

export default function ServicesPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="services-title">
        <div className={styles.heroImage} aria-hidden="true"><div /></div>
        <div className={styles.heroCopy}>
          <nav className={styles.breadcrumbs} aria-label="Навігаційний шлях">
            <Link href="/"><ServiceIcon name="home" /> Головна</Link>
            <span aria-hidden="true">›</span><span aria-current="page">Послуги</span>
          </nav>
          <h1 id="services-title">Послуги</h1>
          <p>Повний супровід замовлення меблів — від першої ідеї та заміру до виготовлення й монтажу.</p>
        </div>
      </section>

      <div className={styles.content}>
        <section aria-labelledby="service-list-title">
          <header className={styles.intro}>
            <h2 id="service-list-title">Меблі, спроєктовані під ваш простір</h2>
            <p>Створюємо меблі для квартир, будинків та офісів в Одесі й області. Працюємо з вашими ескізами, фотографіями або ідеями та супроводжуємо замовлення до встановлення.</p>
          </header>
          <div className={styles.grid}>
            {services.map((service) => (
              <article className={styles.card} key={service.icon}>
                <div className={styles.cardContent}>
                  <div className={styles.cardHeading}><span><ServiceIcon name={service.icon} /></span><h3>{service.title}</h3></div>
                  <p>{service.text}</p>
                  <details>
                    <summary>Детальніше <ServiceIcon name="arrow" /></summary>
                    <p>{service.details}</p>
                  </details>
                </div>
                <div className={styles.cardMedia} data-service={service.icon} aria-hidden="true"><div /></div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.estimate} aria-labelledby="estimate-checklist">
          <h2 id="estimate-checklist">Що потрібно для попереднього розрахунку?</h2>
          <ul>{estimateItems.map(({ icon, text }) => <li key={icon}><ServiceIcon name={icon} /><span>{text}</span></li>)}</ul>
        </section>

        <section className={styles.contact} aria-labelledby="discuss-project">
          <span className={styles.contactIcon}><ServiceIcon name="calendar" /></span>
          <div>
            <h2 id="discuss-project">Готові обговорити ваш проєкт?</h2>
            <p>Залиште заявку — ми уточнимо деталі та підготуємо індивідуальну пропозицію.</p>
          </div>
          <Link href="/rozrahunok" className={styles.cta}>Замовити розрахунок <ServiceIcon name="arrow" /></Link>
        </section>
      </div>
    </main>
  );
}
