import clsx from "clsx";

export default function PageWrapper({
  title,
  description,
  onBack,
  actions = null,
  children,
  className = "",
  maxWidth = null, // "default" => 1400px, строка с utility-классом или null (без ограничения)
}) {
  return (
    <section className={clsx(
      "rounded-2xl border border-[--color-border] bg-[--color-block] shadow-sm",
      "flex flex-col gap-4 p-4 sm:p-6",
      "min-w-0", // важный момент для флекс-контейнера
      className
    )}>
      {/* Заголовок/панель действий */}
      {(title || description || onBack || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h1 className="text-lg sm:text-xl font-bold text-[--color-primary] truncate">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-sm text-[--color-primary]/80 mt-0.5">
                {description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2 rounded-xl border border-[--color-primary] text-[--color-primary]
                           bg-[--color-block] hover:bg-[rgb(var(--color-secondary-rgb),0.08)]
                           transition shadow-sm"
              >
                Назад
              </button>
            )}
            {actions}
          </div>
        </div>
      )}

      {/* Контент */}
      <div
        className={clsx("w-full min-w-0 overflow-x-auto", {
          "max-w-[1400px]": maxWidth === "default",
          "max-w-none": maxWidth === null,
          [maxWidth]: typeof maxWidth === "string" && maxWidth !== "default",
        })}
      >
        {children}
      </div>
    </section>
  );
}
