import { useMemo, useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function FilterPopover({ title, options, value = [], onChange }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const popoverRef = useRef(null);

  const selected = useMemo(() => new Set(value), [value]);

  const toggle = (val) => {
    const next = new Set(selected);
    next.has(val) ? next.delete(val) : next.add(val);
    onChange(Array.from(next));
  };

  const selectAll = () => onChange(options.map((o) => o.value));
  const clearAll = () => onChange([]);

  const label =
    value.length === 0
      ? "…"
      : value.length === options.length
      ? "Все"
      : `${value.length}`;

  // позиция кнопки
  const getPosition = () => {
    if (!buttonRef.current) return { top: 0, left: 0 };
    const rect = buttonRef.current.getBoundingClientRect();
    return {
      top: rect.bottom + window.scrollY + 4,
      left: rect.left + window.scrollX,
    };
  };

  const position = getPosition();

  // закрытие по клику вне
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer text-[--color-primary] hover:opacity-80 select-none px-2 py-1 rounded border border-[--color-border]"
        title={title}
      >
        {label}
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            className="absolute z-50 min-w-[220px] max-w-[320px] rounded-xl border border-[--color-border] bg-[--color-block] p-3 shadow-lg"
            style={{
              top: position.top,
              left: position.left,
            }}
          >
            <div className="text-sm font-medium mb-2 text-[--color-primary]">
              {title}
            </div>
            <div className="max-h-60 overflow-y-auto pr-1 space-y-1">
              {options.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selected.has(opt.value)}
                    onChange={() => toggle(opt.value)}
                  />
                  <span className="truncate" title={opt.label}>
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>
            <div className="flex justify-between gap-2 pt-3">
              <button
                type="button"
                className="text-[--color-primary]"
                onClick={clearAll}
              >
                Очистить
              </button>
              <button
                type="button"
                className="text-[--color-primary]"
                onClick={selectAll}
              >
                Выбрать всё
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
