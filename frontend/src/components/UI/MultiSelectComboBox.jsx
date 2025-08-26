import Select from "react-select";

export default function MultiSelectComboBox({
  options = [],
  value = [],
  onChange,
  placeholder = "Выберите...",
  className = "",
}) {
  return (
    <Select
      isMulti
      options={options}
      value={options.filter((opt) => value.includes(opt.value))}
      onChange={(selected) => onChange(selected ? selected.map((s) => s.value) : [])}
      placeholder={placeholder}
      className={className}
      classNamePrefix="select"
      menuPlacement="top" // Открывать меню вверх
      menuPortalTarget={document.body} // Рендерить в body
      styles={{
        menuPortal: (base) => ({ ...base, zIndex: 9999 }), // Высокий z-index
        control: (base, state) => ({
          ...base,
          borderColor: state.isFocused ? "var(--color-primary)" : "var(--color-border)",
          borderWidth: "1px",
          borderRadius: "0.75rem",
          backgroundColor: "var(--color-block)",
          boxShadow: state.isFocused ? "0 0 0 2px var(--color-primary)" : "none",
          fontFamily: "Roboto",
          fontSize: "0.875rem",
          padding: "2px",
          minHeight: "38px",
        }),
        menu: (base) => ({
          ...base,
          backgroundColor: "var(--color-block)", // Фон списка, как в ComboBox
          border: "none", // Убираем лишние границы
          margin: 0, // Убираем отступы, чтобы не было белых полос
          padding: 0, // Убираем внутренние отступы
          boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)", // Тень, как в ComboBox (shadow)
        }),
        option: (base, { isSelected }) => ({
          ...base,
          backgroundColor: isSelected ? "var(--color-secondary)/20" : "var(--color-block)", // Только выбор, без ховер
          color: isSelected ? "var(--color-text)" : "var(--color-primary)",
          fontFamily: "Roboto",
          fontSize: "0.875rem",
          padding: "6px 12px", // Совпадает с ComboBox (px-3 py-2)
          margin: 0, // Убираем лишние отступы
        }),
        multiValue: (base) => ({
          ...base,
          backgroundColor: "var(--color-secondary)",
          color: "white",
          borderRadius: "0.5rem",
        }),
        multiValueLabel: (base) => ({
          ...base,
          color: "white",
          fontWeight: 500,
          padding: "0 4px",
        }),
        multiValueRemove: (base) => ({
          ...base,
          color: "white",
          ":hover": {
            backgroundColor: "var(--color-primary)",
            color: "white",
          },
        }),
        placeholder: (base) => ({
          ...base,
          color: "var(--color-muted)",
          fontFamily: "Roboto",
        }),
        dropdownIndicator: (base) => ({
          ...base,
          color: "var(--color-primary)",
          ":hover": { color: "var(--color-secondary)" },
        }),
        indicatorSeparator: () => ({ display: "none" }),
      }}
    />
  );
}