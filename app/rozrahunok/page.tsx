import { PageHeader } from "@/components/PageHeader";
import { LeadForm } from "@/components/LeadForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Розрахунок вартості меблів на замовлення | ViraMebel",
  description:
    "Залиште заявку на попередній розрахунок меблів на замовлення в Одесі. Опишіть проєкт, розміри та побажання.",
};

export default function EstimatePage() {
  return (
    <main>
      <PageHeader
        title="Замовити розрахунок"
        subtitle="Заповніть коротку форму — уточнимо деталі та повернемося з розрахунком."
      />

      <div className="container" style={{ paddingBottom: 28 }}>
        <LeadForm variant="estimate" />
      </div>
    </main>
  );
}
