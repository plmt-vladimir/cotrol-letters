import { useState, useEffect, useRef, useMemo } from "react";
import clsx from "clsx";

function useDebounced(value, delay = 180) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function ComboBox({
  options = [],
  label,
  onChange,
  placeholder = "Выберите...",
  className = "",
  size = "md",
  value,
  allowFreeText = false,
}) {
  const [inputValue, setInputValue] = useState("");
  const debouncedInput = useDebounced(inputValue, 180);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef();

  const sizeClasses = {
    sm: "text-sm py-1 px-2",
    md: "text-base py-2 px-3",
  };
  const optionSizeClass = size === "sm" ? "text-sm py-1" : "py-2";

  const normalized = useMemo(() => {
    return (options || []).map((o) => ({
      ...o,
      _lc: String(o?.label ?? "").toLowerCase(),
    }));
  }, [options]);

  useEffect(() => {
    if (value == null) {
      setInputValue("");
      return;
    }
    if (typeof value === "object" && "label" in value) {
      setInputValue(value.label ?? "");
    } else {
      const match = options.find((opt) => opt.value === value);
      setInputValue(match?.label ?? "");
    }
  }, [value, options]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        if (
          allowFreeText &&
          inputValue &&
          (!value || (typeof value === "object" && value.label !== inputValue))
        ) {
          onChange?.({ value: inputValue, label: inputValue });
        }
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [inputValue, onChange, allowFreeText, value]);

  const MAX_ITEMS = 50;
  const filteredOptions = useMemo(() => {
    const q = debouncedInput.trim().toLowerCase();
    if (!q) return normalized.slice(0, MAX_ITEMS);

    const starts = [];
    const contains = [];
    for (const opt of normalized) {
      const i = opt._lc.indexOf(q);
      if (i === 0) starts.push(opt);
      else if (i > 0) contains.push(opt);
      if (starts.length + contains.length >= MAX_ITEMS) break;
    }
    return starts.concat(contains).slice(0, MAX_ITEMS);
  }, [normalized, debouncedInput]);

  useEffect(() => {
    if (filteredOptions.length === 0) setHighlightIndex(-1);
    else if (highlightIndex === -1) setHighlightIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-comments
  }, [filteredOptions.length]);

  const listboxId = useMemo(
    () => `cbx-${Math.random().toString(36).slice(2, 8)}`,
    []
  );

  const handleSelect = (option) => {
    setInputValue(option.label ?? "");
    onChange?.(option);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;
    const len = filteredOptions.length;
    if (!len) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) => (prev + 1) % len);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => (prev - 1 + len) % len);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const opt = filteredOptions[highlightIndex];
      if (opt) handleSelect(opt);
      else if (allowFreeText && inputValue) {
        onChange?.({ value: inputValue, label: inputValue });
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className={clsx("relative", className)} ref={containerRef}>
      {label && <label className="text-[--color-primary] mb-1 block">{label}</label>}

      <div className="relative">
        <input
          type="text"
          value={inputValue}
          placeholder={placeholder}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          className={clsx(
            "w-full rounded-xl border border-[--color-border] text-[--color-text] bg-[rgb(var(--color-surface-rgb,255_255_255))] font-['Roboto'] shadow-sm pr-8",
            "focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:border-[--color-primary]",
            sizeClasses[size]
          )}
          onBlur={() => {
            setTimeout(() => {
              if (
                allowFreeText &&
                inputValue &&
                (!value || (typeof value === "object" && value.label !== inputValue))
              ) {
                onChange?.({ value: inputValue, label: inputValue });
              }
              setIsOpen(false);
            }, 150);
          }}
        />

        {/* Крестик-сброс */}
        {inputValue && (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[--color-muted] hover:text-[--color-error]"
            onClick={() => {
              setInputValue("");
              onChange?.(null);
            }}
            tabIndex={-1}
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-50 mt-1 w-full max-h-48 overflow-y-auto rounded-xl border border-[--color-border] bg-[rgb(var(--color-surface-rgb,255_255_255))] shadow-xl"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-[--color-muted] text-sm">Ничего не найдено</li>
          ) : (
            filteredOptions.map((option, index) => {
              const highlighted = index === highlightIndex;
              return (
                <li
                  key={option.value ?? index}
                  role="option"
                  aria-selected={highlighted}
                  className={clsx(
                    "px-3 cursor-pointer text-[--color-text]",
                    optionSizeClass,
                    highlighted
                      ? "bg-[rgb(var(--color-secondary-rgb))]/15"
                      : "hover:bg-[rgb(var(--color-secondary-rgb))]/10"
                  )}
                  onMouseDown={() => handleSelect(option)}
                >
                  {option.label}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
