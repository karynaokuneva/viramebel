import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { Hero } from "@/components/Hero";
import { getCatalogCategories } from "@/lib/catalog/getCategories";
import { getCatalogProjects } from "@/lib/catalog/getProjects";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Меблі на замовлення в Одесі | Кухні, шафи, гардеробні",
  description:
    "Виготовлення меблів на замовлення в Одесі: кухні, шафи-купе, гардеробні та офісні меблі. Проєктування, виробництво, доставка і монтаж.",
};

const icons = {
  measure: "M3 16 16 3l5 5L8 21z M7 12l2 2m2-6 2 2m2-6 2 2",
  layers: "m2 8 10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5",
  cabinet: "M4 3h16v18H4z M12 3v18 M8 10v4m8-4v4",
  check: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z M9 12l2 2 4-4",
  pencil: "m4 20 4-1L20 7l-3-3L5 16z M14 7l3 3",
  delivery: "M2 5h12v12H2z M14 9h4l4 4v4h-8 M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  message: "M3 4h18v13H9l-5 4v-4H3z M7 9h10m-10 4h7",
  arrow: "M4 12h15m-6-6 6 6-6 6",
} as const;

function HomeIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
      strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

const categoryDescriptions: Record<string, string> = {
  kukhni: "Кухні під ваше планування",
  "shafy-kupe": "Зручне зберігання речей",
  garderobni: "Продумане наповнення",
  pryhozhi: "Рішення для передпокою",
  vitalni: "Меблі для відпочинку й зберігання",
  dytiachi: "Меблі для дитячих кімнат",
  ofis: "Меблі для робочого простору",
};

const qualities = [
  { icon: "measure", title: "Індивідуальні розміри", text: "Під ваш простір" },
  { icon: "layers", title: "Підбір матеріалів", text: "МДФ, ДСП, скло та дерево" },
  { icon: "cabinet", title: "Сучасна фурнітура", text: "Для щоденного користування" },
  { icon: "check", title: "Монтаж на об’єкті", text: "З перевіркою результату" },
] as const;

const benefits = [
  { icon: "measure", title: "Безкоштовний замір", text: "Визначаємо точні розміри й враховуємо особливості приміщення." },
  { icon: "pencil", title: "Індивідуальний проєкт", text: "Підбираємо рішення під ваш простір, побажання та бюджет." },
  { icon: "cabinet", title: "Власне виробництво", text: "Контролюємо виготовлення та відповідність погодженому проєкту." },
  { icon: "layers", title: "Підбір матеріалів", text: "Пояснюємо різницю між фасадами, стільницями й фурнітурою." },
  { icon: "delivery", title: "Доставка та монтаж", text: "Доставляємо й встановлюємо готові меблі на об’єкті." },
  { icon: "message", title: "Робота з вашими ідеями", text: "Надішліть ескіз або фото бажаного рішення для обговорення." },
] as const;

const workStages = [
  { title: "Проєктування", text: "Обговорюємо побажання, робимо замір, підбираємо матеріали та погоджуємо проєкт." },
  { title: "Виробництво", text: "Виготовляємо меблі за погодженими розмірами та перевіряємо якість." },
  { title: "Доставка та монтаж", text: "Встановлюємо меблі та перевіряємо результат разом із клієнтом." },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, projects] = await Promise.all([getCatalogCategories(), getCatalogProjects()]);
  const featured = projects.slice(0, 3);

  return (
    <main className={styles.home}>
      <Hero />

      <div className={styles.body}>
        <ul className={styles.qualities} aria-label="Що ми пропонуємо">
          {qualities.map(({ icon, title, text }) => (
            <li key={title}><HomeIcon name={icon} /><div><strong>{title}</strong><p>{text}</p></div></li>
          ))}
        </ul>

        <section className={styles.section} aria-labelledby="directions-title">
          <div className={styles.sectionHeading}>
            <div><h2 id="directions-title">Наші напрямки</h2><p>Оберіть категорію, щоб переглянути приклади робіт.</p></div>
            <Link href="/katalog" className={styles.sectionLink}>Переглянути каталог <HomeIcon name="arrow" /></Link>
          </div>
          <div className={styles.categoryGrid}>
            {categories.map((category) => {
              const cover = projects.find((project) => project.categorySlug === category.slug && project.photoUrls?.[0])?.photoUrls?.[0];
              const source = cover ?? (category.slug === "kukhni" ? "/hero.jpg" : undefined);
              return (
                <Link key={category.id} href={`/katalog/${category.slug}`} className={styles.categoryCard}>
                  {source && <Image src={source} alt="" fill unoptimized sizes="(max-width: 600px) 50vw, 20vw" />}
                  <div className={styles.tileCaption}>
                    <HomeIcon name="cabinet" />
                    <div className={styles.tileText}>
                      <h3>{category.title}</h3>
                      <p>{categoryDescriptions[category.slug] ?? "Меблі під ваші розміри"}</p>
                    </div>
                    <span className={styles.tileArrow}><HomeIcon name="arrow" /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="benefits-title">
          <h2 id="benefits-title">Чому клієнти обирають нас</h2>
          <ul className={styles.benefitsGrid}>
            {benefits.map(({ icon, title, text }) => (
              <li key={title}><HomeIcon name={icon} /><div><h3>{title}</h3><p>{text}</p></div></li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="work-title">
          <h2 id="work-title">Як ми працюємо</h2>
          <ol className={styles.stageGrid}>
            {workStages.map(({ title, text }) => (
              <li key={title}><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </section>

        <section id="projects" className={styles.section} aria-labelledby="projects-title">
          <div className={styles.sectionHeading}>
            <div><h2 id="projects-title">Наші реалізовані проєкти</h2><p>Приклади меблів, створених за індивідуальними розмірами.</p></div>
            <Link href="/katalog" className={styles.sectionLink}>Усі проєкти <HomeIcon name="arrow" /></Link>
          </div>
          {featured.length > 0 ? (
            <div className={styles.projectsGrid}>
              {featured.map((project) => (
                <Link key={project.slug} href={`/portfolio/${project.slug}`} className={styles.projectCard}>
                  {project.photoUrls?.[0] && <Image src={project.photoUrls[0]} alt="" fill unoptimized
                    sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" />}
                  <div className={styles.tileCaption}>
                    <h3>{project.title ?? project.coverLabel}</h3>
                    <span className={styles.tileArrow}><HomeIcon name="arrow" /></span>
                  </div>
                </Link>
              ))}
            </div>
          ) : <p className={styles.empty}>Поки що немає опублікованих проєктів.</p>}
        </section>

        <section className={styles.estimate} aria-labelledby="estimate-title">
          <div className={styles.estimateText}>
            <h2 id="estimate-title">Розрахуємо вартість вашого проєкту</h2>
            <p>Розкажіть про приміщення, розміри та побажання. Ми допоможемо підібрати рішення для вашого простору.</p>
            <Link href="/rozrahunok" className={styles.estimateButton}>Замовити розрахунок <HomeIcon name="arrow" /></Link>
          </div>
          <div className={styles.estimateImage}>
            <Image src="/hero.jpg" alt="" fill sizes="(max-width: 600px) 100vw, 40vw" />
          </div>
        </section>
      </div>
    </main>
  );
}
