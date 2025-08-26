// C:\Users\User\control-letters\frontend\src\components\pages\HomePage.jsx
import PageWrapper from "@/components/layout/PageWrapper";
import Button from "@/components/UI/Button";
import Label from "@/components/UI/Label";
import { Plus } from "lucide-react";

const companies = [
  { id: 1, name: "Пальметто", short: "П", accent: "from-[--color-primary] to-[--color-secondary]" },
  { id: 2, name: "Тверьгранд", short: "ТГ", accent: "from-[--color-secondary] to-[--color-primary]" },
  { id: 3, name: "Электросервис", short: "ЭС", accent: "from-[--color-primary] to-[--color-muted]" },
  { id: 4, name: "Структура", short: "С", accent: "from-[--color-secondary] to-[--color-muted]" },
];

function CompanyCard({ name, short, accent }) {
  return (
    <div
      className="
        group rounded-2xl border border-[--color-border] bg-[--color-block]
        p-4 w-full sm:w-[calc(50%-0.5rem)] xl:w-[calc(25%-0.75rem)]
        hover:shadow-md hover:-translate-y-0.5 transition-all duration-200
        flex items-center gap-4
      "
    >
      {/* Псевдологотип с инициалами */}
      <div
        className={`
          shrink-0 h-12 w-12 rounded-xl text-white grid place-items-center
          bg-gradient-to-br ${accent}
        `}
      >
        <span className="font-semibold">{short}</span>
      </div>

      <div className="min-w-0">
        <Label weight="bold" className="truncate">{name}</Label>
        <p className="text-xs text-[--color-muted] mt-0.5">
          Организация • карточка-заглушка
        </p>
      </div>

      {/* Статус/бейдж справа (заглушка) */}
      <div className="ml-auto">
        <span className="text-[10px] px-2 py-1 rounded-full border border-[--color-border] text-[--color-primary]">
          активна
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <PageWrapper
      title="Организации"
      description="Список компаний проекта ."
      className="p-0"
      maxWidth="default"
      actions={
        <Button onClick={() => { /* заглушка */ }}>
          <Plus size={16} className="mr-1" />
          Добавить
        </Button>
      }
    >
      {/* Поиск/фильтр — чисто визуально, без логики */}
      <div className="mb-4 flex flex-wrap gap-2 items-center">
        <input
          type="text"
          placeholder="Поиск по названию..."
          className="
            h-9 px-3 rounded-xl bg-[--color-block] text-[--color-text]
            border border-[--color-border] outline-none
            focus:ring-2 focus:ring-[--color-primary]/30 transition
            w-full sm:w-72
          "
        />
      </div>

      {/* Сетка карточек */}
      <div className="flex flex-wrap gap-3">
        {companies.map((c) => (
          <CompanyCard key={c.id} name={c.name} short={c.short} accent={c.accent} />
        ))}
      </div>
    </PageWrapper>
  );
}
