import { Trash2, Plus } from "lucide-react";
import { useState, useEffect, useRef, useCallback, memo } from "react";
import Input from "@/components/UI/Input";

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const MemoizedRow = memo(
  ({
    row,
    rowIndex,
    columns,
    handleUpdate,
    handleDelete,
    handleInsert,
    selectedRowIndex,
    setSelectedRowIndex,
  }) => {
    return (
      <tr
        className={`hover:bg-gray-100 cursor-pointer ${
          selectedRowIndex === rowIndex ? "bg-[--color-secondary]" : ""
        }`}
        onClick={() => setSelectedRowIndex(rowIndex)}
      >
        {columns.map((col) => (
          <td key={col.key} className="p-2 border-b border-[--color-border]">
            {col.editable !== false ? (
              <Input
                value={row[col.key] || ""}
                onChange={(e) => handleUpdate(rowIndex, col.key, e.target.value)}
                className="w-full text-sm text-[--color-primary]"
              />
            ) : (
              <span className="text-[--color-primary]">{row[col.key]}</span>
            )}
          </td>
        ))}
        <td className="p-2 border-b border-[--color-border] text-center text-[--color-primary]">
          <div className="flex justify-center items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleInsert(rowIndex);
              }}
              title="Добавить строку после"
            >
              <Plus size={16} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(rowIndex);
              }}
              title="Удалить строку"
            >
              <Trash2 size={16} className="text-red-600" />
            </button>
          </div>
        </td>
      </tr>
    );
  }
);

export default function EditableTable({ columns, data, onChange, sort = false }) {
  const [selectedRowIndex, setSelectedRowIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ROWS_PER_PAGE = 20;
  const addedInitialEmptyRow = useRef(false);

  const debouncedData = useDebounce(data, 300);

  // Добавляем пустую строку при первой загрузке, если её нет
  useEffect(() => {
    if (!addedInitialEmptyRow.current && Array.isArray(debouncedData)) {
      const lastRow = debouncedData[debouncedData.length - 1];
      const isEmptyRow = (row) => columns.every((col) => !row?.[col.key]);
      if (!lastRow || !isEmptyRow(lastRow)) {
        handleInsert();
      }
      addedInitialEmptyRow.current = true;
    }
  }, [debouncedData]);

  const handleUpdate = useCallback(
    (rowIndex, key, value) => {
      const updated = [...data];
      updated[rowIndex] = { ...updated[rowIndex], [key]: value };
      onChange(updated);
    },
    [data, onChange]
  );

  const handleDelete = useCallback(
    (rowIndex) => {
      const updated = [...data];
      updated.splice(rowIndex, 1);
      onChange(updated);
      if (selectedRowIndex === rowIndex) setSelectedRowIndex(null);
      const totalPages = Math.ceil(updated.length / ROWS_PER_PAGE);
      if (currentPage > totalPages) setCurrentPage(totalPages || 1);
    },
    [data, onChange, selectedRowIndex, currentPage]
  );

  const handleInsert = useCallback(
    (index) => {
      const newRow = {};
      columns.forEach((col, colIndex) => {
        // Копируем первый столбец при сортировке
        if (sort && colIndex === 0 && index !== undefined) {
          newRow[col.key] = data[index]?.[col.key] || "";
        } else {
          newRow[col.key] = "";
        }
      });

      const updated = [...data];
      const insertIndex =
        index !== undefined ? index + 1 : selectedRowIndex !== null ? selectedRowIndex + 1 : data.length;
      updated.splice(insertIndex, 0, newRow);
      onChange(updated);
    },
    [data, onChange, columns, selectedRowIndex, sort]
  );

  // Сортировка для отображения
  const displayData = sort
    ? [...data].sort((a, b) => {
        const key = columns[0].key;
        const aVal = (a[key] || "").toString().trim();
        const bVal = (b[key] || "").toString().trim();
        if (!aVal && bVal) return 1; // пустые вниз
        if (aVal && !bVal) return -1;
        return aVal.localeCompare(bVal, "ru", { numeric: true });
      })
    : data;

  const totalPages = Math.ceil(displayData.length / ROWS_PER_PAGE);
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const visibleData = displayData.slice(startIndex, startIndex + ROWS_PER_PAGE);

  return (
    <div>
      {/* Кнопка сверху */}
      <div className="flex justify-end mb-2">
        <button
          className="px-3 py-1 bg-[--color-primary] text-white rounded text-sm"
          onClick={() => handleInsert()}
        >
          + Добавить строку
        </button>
      </div>

      <table className="w-full text-sm border border-[--color-border] bg-[--color-block]">
        <thead className="bg-[--color-background]">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="p-2 border-b border-[--color-border] text-left text-[--color-primary]"
              >
                {col.label}
              </th>
            ))}
            <th className="p-2 border-b border-[--color-border] text-center text-[--color-primary]">
              Действия
            </th>
          </tr>
        </thead>
        <tbody>
          {visibleData.map((row) => {
            const originalIndex = data.indexOf(row);
            return (
              <MemoizedRow
                key={originalIndex}
                row={row}
                rowIndex={originalIndex}
                columns={columns}
                handleUpdate={handleUpdate}
                handleDelete={handleDelete}
                handleInsert={handleInsert}
                selectedRowIndex={selectedRowIndex}
                setSelectedRowIndex={setSelectedRowIndex}
              />
            );
          })}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="flex justify-center mt-4 gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-[--color-secondary] text-white rounded text-sm disabled:opacity-50"
          >
            Предыдущая
          </button>
          <span className="self-center text-[--color-primary]">
            Страница {currentPage} из {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-[--color-secondary] text-white rounded text-sm disabled:opacity-50"
          >
            Следующая
          </button>
        </div>
      )}
    </div>
  );
}
