import clsx from "clsx";

export default function FormField({
  type = "text",
  label,
  name,
  value,
  checked,
  onChange,
  disabled = false,
  error = false,
  className = "",
  id,
  children,
}) {
  const isCheckbox = type === "checkbox";
  const isRadio = type === "radio";
  const isTextInput = !isCheckbox && !isRadio;

  const sharedProps = {
    name,
    value,
    checked,
    onChange,
    disabled,
    id,
    type,
    className: clsx(
      "transition",
      isTextInput &&
        "px-3 py-2 rounded-xl border border-[--color-border] bg-[--color-block] text-[--color-text] focus:outline-none focus:ring-2 focus:ring-[--color-primary]",
      isCheckbox && "w-5 h-5 bg-check rounded border border-[--color-border] accent-[--color-primary]",
      isRadio && "w-5 h-5 rounded-full border border-[--color-border] text-[--color-primary] accent-[--color-primary]",
      error && "ring-1 ring-[--color-error]",
    ),
  };

  return (
    <label
      className={clsx(
        "flex items-center gap-2",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {children ? (
        children
      ) : (
        <>
          <input {...sharedProps} />
          {label && (
            <span className="text-sm text-[--color-text] font-[Roboto]">
              {label}
            </span>
          )}
        </>
      )}
    </label>
  );
}
