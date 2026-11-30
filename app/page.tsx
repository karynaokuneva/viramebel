import Link from "next/link";
import type { Metadata } from "next";

import { Hero } from "@/components/Hero";
import { ProjectCard } from "@/components/ProjectCard";
import { categories } from "@/data/categories";
import { projects } from "@/data/projects";

import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Меблі на замовлення в Одесі | Кухні, шафи, гардеробні",
  description:
    "Виготовлення меблів на замовлення в Одесі: кухні, шафи-купе, гардеробні та офісні меблі. Проєктування, виробництво, доставка і монтаж.",
};

const categoryDescriptions: Record<string, string> = {
  "kukhni": "Проєктування, виготовлення та монтаж кухонь під розміри вашого приміщення.",
  "shafy-kupe": "Функціональні шафи-купе для спальні, передпокою або іншого простору.",
  "garderobni": "Гардеробні системи з продуманим внутрішнім наповненням.",
  "pryhozhi": "Компактні рішення для зберігання у передпокої.",
  "vitalni": "Меблі для вітальні, які поєднують зручність і цілісний стиль інтер’єру.",
  "dytiachi": "Меблі для дитячих кімнат з урахуванням простору та щоденних потреб.",
  "ofis": "Столи, шафи та інші меблі для офісних і комерційних приміщень.",
};

const benefits = [
  { title: "Безкоштовний замір", text: "Допомагаємо визначити точні розміри та врахувати особливості приміщення." },
  { title: "Індивідуальний проєкт", text: "Підбираємо рішення під ваш простір, побажання та затверджений бюджет." },
  { title: "Власне виробництво", text: "Контролюємо процес виготовлення та відповідність погодженому проєкту." },
  { title: "Підбір матеріалів", text: "Пояснюємо різницю між матеріалами та допомагаємо зробити обґрунтований вибір." },
  { title: "Доставка та монтаж", text: "Організовуємо доставку і встановлення готових меблів на об’єкті." },
  { title: "Робота з вашими ідеями", text: "Можна надіслати ескіз або фотографію бажаного рішення для обговорення." },
];

const workStages = [
  { number: "01", title: "Проєктування", text: "Обговорюємо побажання, робимо замір, підбираємо матеріали та погоджуємо проєкт." },
  { number: "02", title: "Виробництво", text: "Виготовляємо меблі за погодженими розмірами та перевіряємо якість результату." },
  { number: "03", title: "Доставка та монтаж", text: "Доставляємо готовий виріб, встановлюємо його та перевіряємо результат разом із клієнтом." },
];

export default function HomePage() {
  return (
    <main>
      <Hero />

      <section className={styles.section}>
        <div className="container">
          <div className={styles.textBlock}>
            <h2 className={styles.h2}>Виготовлення меблів на замовлення в Одесі</h2>
            <p className={styles.lead}>
              ViraMebel створює меблі для квартир, будинків та офісів за індивідуальними розмірами.
              Ми допомагаємо пройти весь шлях — від першої ідеї та заміру до виробництва, доставки й монтажу.
            </p>
            <p className={styles.p}>
              Кожен проєкт адаптуємо до планування приміщення, стилю інтер’єру та практичних потреб клієнта.
              Для попереднього розрахунку достатньо залишити заявку й описати бажаний результат.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.sectionAlt}>
        <div className="container">
          <h2 className={styles.h2}>Наші напрямки</h2>
          <p className={styles.lead}>Оберіть категорію, щоб переглянути приклади робіт і дізнатися більше про рішення.</p>
          <div className={styles.categoryGrid}>
            {categories.map((category) => (
              <Link key={category.id} className={styles.categoryCard} href={`/katalog/${category.slug}`}>
                <span className={styles.cardTitle}>{category.title}</span>
                <span className={styles.cardText}>{categoryDescriptions[category.slug] ?? "Індивідуальні меблі під ваші розміри."}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="container">
          <h2 className={styles.h2}>Чому клієнти обирають нас</h2>
          <div className={styles.benefitsGrid}>
            {benefits.map((benefit) => (
              <article key={benefit.title} className={styles.benefitCard}>
                <h3 className={styles.h3}>{benefit.title}</h3>
                <p className={styles.p}>{benefit.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sectionAlt}>
        <div className="container">
          <h2 className={styles.h2}>Як ми працюємо</h2>
          <div className={styles.stageGrid}>
            {workStages.map((stage) => (
              <article key={stage.number} className={styles.stageCard}>
                <span className={styles.stageNumber}>{stage.number}</span>
                <h3 className={styles.h3}>{stage.title}</h3>
                <p className={styles.p}>{stage.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="container">
          <div className={styles.splitBlock}>
            <div>
              <h2 className={styles.h2}>Матеріали та фурнітура</h2>
              <p className={styles.lead}>Підбираємо матеріали та фурнітуру відповідно до проєкту, стилю, навантаження й бюджету.</p>
              <ul className={styles.materialList}>
                <li>ДСП, МДФ та інші листові матеріали.</li>
                <li>Фасади, скло, дерево та стільниці для різних рішень.</li>
                <li>Фурнітура для зручного та довговічного користування.</li>
              </ul>
            </div>
            <div className={`card ${styles.infoCard}`}>
              <strong>Потрібен попередній розрахунок?</strong>
              <p className={styles.p}>Розкажіть про приміщення, розміри та свої побажання — ми допоможемо визначити наступні кроки.</p>
              <Link href="/rozrahunok" className={styles.primaryBtn}>Замовити розрахунок</Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.sectionAlt}>
        <div className="container">
          <div className={styles.sectionHeadingRow}>
            <div>
              <h2 className={styles.h2}>Наші реалізовані проєкти</h2>
              <p className={styles.lead}>Приклади меблів, створених за індивідуальними побажаннями клієнтів.</p>
            </div>
            <Link href="/katalog" className={styles.secondaryBtn}>Переглянути весь каталог</Link>
          </div>
          <div className={styles.projectsGrid}>
            {projects.slice(0, 3).map((project) => (
              <ProjectCard key={project.slug} href={`/portfolio/${project.slug}`} label={project.coverLabel} title={project.title} />
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sectionCta}>
        <div className="container">
          <h2 className={styles.h2}>Розрахуємо вартість вашого проєкту</h2>
          <p className={styles.ctaText}>Розкажіть нам про ваші побажання, і ми допоможемо підібрати рішення для вашого простору.</p>
          <Link href="/rozrahunok" className={styles.primaryBtn}>Замовити розрахунок</Link>
        </div>
      </section>
    </main>
  );
}
