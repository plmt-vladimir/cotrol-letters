import { useState, useMemo } from "react";
import Input from "@/components/UI/Input";
import FilterPopover from "@/components/UI/FilterPopover";
import clsx from "clsx";
import { Search, ChevronUp, ArrowUpDown, ChevronDown } from "lucide-react";

export default function FilterableTable({
  columns,
  data,
  dynamicOptions = {},
  className = "",
  tableWidth = "w-full",
  pageSize = 50,
  onRowClick,
  defaultMinColWidth = "6rem"
}) {
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [expandedCells, setExpandedCells] = useState(new Set());
  const [hiddenCols, setHiddenCols] = useState(new Set());


  const toggleColumn = (accessor) => {
    setHiddenCols(prev => {
      const next = new Set(prev);
      next.has(accessor) ? next.delete(accessor) : next.add(accessor);
      return next;
    });
  };

  const showAllColumns = () => setHiddenCols(new Set());
  const hideAllColumns = () => setHiddenCols(new Set(columns.map(c => c.accessor)));

  const visibleColumns = useMemo(
    () => columns.filter(c => !hiddenCols.has(c.accessor)),
    [columns, hiddenCols]
  );

  const isTextClamped = (text, clampLines) => {
    if (!text) return false;
    return text.split(/\r?\n/).length > clampLines || text.length > clampLines * 50;
  };
  const toggleCell = (rowKey, accessor) => {
    const key = `${rowKey}:${accessor}`;
    setExpandedCells(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const renderCell = (col, row, rowIdx) => {
    const value = row[col.accessor];
    if (typeof col.render === "function") {
      return col.render(value, row, rowIdx);
    }
    if (col.expandable && col.clampLines && typeof value === "string" && isTextClamped(value, col.clampLines)) {
      const key = `${row.id ?? row._id ?? row.key}:${col.accessor}`;
      const expanded = expandedCells.has(key);

      return (
        <div className="relative group">
          <div
            style={
              expanded
                ? { whiteSpace: "pre-wrap", wordBreak: "break-word" }
                : {
                  display: "-webkit-box",
                  WebkitLineClamp: col.clampLines,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  wordBreak: "break-word",
                  whiteSpace: "pre-wrap",
                }
            }
            title={value}
          >
            {value}
          </div>

          <button
            type="button"
            aria-label={expanded ? "Свернуть" : "Развернуть"}
            onClick={(e) => {
              e.stopPropagation();
              toggleCell(row.id ?? row._id ?? row.key, col.accessor);
            }}
            className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity
                       text-[--color-primary] hover:text-[--color-secondary]"
          >
            {expanded ? <ChevronUp size={16} /> : <Search size={16} />}
          </button>
        </div>
      );
    }
    return value ?? "—";
  };

  const prepared = useMemo(() => {
    if (!Array.isArray(data) || !data.length) return [];
    return data.map((row) => {

      const r = { ...row };
      for (const col of columns) {
        const v = row[col.accessor];
        if (v == null) continue;

        if (
          col.filterType === "text" ||
          col.filterType === "smartText" ||
          col.filterType === "select"
        ) {
          r[`__${col.accessor}_lower`] = String(v).toLowerCase();
        }

        if (col.filterType === "date") {
          r[`__${col.accessor}_ts`] =
            typeof v === "number" ? v : new Date(v).getTime();
        }
        if (col.filterType === "number") {
          const num = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
          r[`__${col.accessor}_num`] = Number.isFinite(num) ? num : null;
        }
      }
      return r;
    });
  }, [data, columns]);

  const uniqueValues = useMemo(() => {
    const uniques = {};
    for (const col of columns) {
      if (!col.noFilter && !["date", "dynamicSelect", "number"].includes(col.filterType)) {
        const set = new Set();
        for (const row of prepared) {
          const v = row[col.accessor];
          if (v != null) set.add(v);
        }
        uniques[col.accessor] = Array.from(set).map((val) => ({
          label: String(val),
          value: val,
        }));
      }
    }
    return uniques;
  }, [columns, prepared]);

  const handleFilterChange = (accessor, selectedValues, type = "value") => {
    setFilters((prev) => {
      const next = { ...prev };
      if (type === "from" || type === "to") {
        next[`${accessor}_${type}`] = selectedValues;
      } else {
        next[accessor] = selectedValues || [];
        if (Array.isArray(selectedValues) && selectedValues.length === 0) {
          delete next[accessor];
        } else if (typeof selectedValues === "string" && selectedValues.trim() === "") {
          delete next[accessor];
        } else {
          next[accessor] = selectedValues;
        }
      }
      return next;
    });
    setPage(1);
  };

  const handleSort = (accessor) => {
    const column = columns.find((c) => c.accessor === accessor);
    if (column?.noSort) return;
    if (sortBy === accessor) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(accessor);
      setSortDirection("asc");
    }
  };

  const filteredData = useMemo(() => {
    if (!prepared.length) return prepared;
    return prepared.filter((row) =>
      columns.every((col) => {
        if (col.noFilter) return true;

        const filter = filters[col.accessor];
        const fromDate = filters[`${col.accessor}_from`];
        const toDate = filters[`${col.accessor}_to`];
        const value = row[col.accessor];

        if (!filter && !fromDate && !toDate) return true;


        if (value == null) return false;

        if (col.filterType === "select") {
          return Array.isArray(filter) && filter.length ? filter.includes(value) : true;
        }

        if (col.filterType === "text") {
          const q = String(filter || "").toLowerCase();
          if (Array.isArray(filter) && filter.length) {
            return filter.includes(value);
          }
          return !q || row[`__${col.accessor}_lower`]?.includes(q);
        }

        if (col.filterType === "smartText") {
          const words = String(filter || "").toLowerCase().split(/\s+/).filter(Boolean);
          if (!words.length) return true;
          const hay = row[`__${col.accessor}_lower`] ?? String(value).toLowerCase();
          return words.every((w) => hay.includes(w));
        }

        if (col.filterType === "date") {
          const ts = row[`__${col.accessor}_ts`];
          const from = fromDate ? new Date(fromDate).getTime() : -Infinity;
          const to = toDate ? new Date(toDate).getTime() : Infinity;
          if (ts == null) return false;
          return ts >= from && ts <= to;
        }
        if (col.filterType === "number") {
          const num = row[`__${col.accessor}_num`];
          const fromRaw = filters[`${col.accessor}_from`];
          const toRaw = filters[`${col.accessor}_to`];
          const from = fromRaw === "" || fromRaw == null ? -Infinity : parseFloat(String(fromRaw).replace(",", "."));
          const to = toRaw === "" || toRaw == null ? Infinity : parseFloat(String(toRaw).replace(",", "."));
          if (num == null) return false;
          return num >= from && num <= to;
        }
        if (col.filterType === "dynamicSelect") {
          return Array.isArray(filter) && filter.length ? filter.includes(value) : true;
        }

        // дефолт — текстовое включение
        const q = String(filter || "").toLowerCase();
        return !q || String(value).toLowerCase().includes(q);
      })
    );
  }, [prepared, columns, filters]);

  const sortedData = useMemo(() => {
    if (!sortBy) return filteredData;
    const col = columns.find((c) => c.accessor === sortBy);
    const isText =
      col &&
      (col.filterType === "text" ||
        col.filterType === "smartText" ||
        col.filterType === "select");

    const isNumber = col && col.filterType === "number";
    const key = isText
      ? `__${sortBy}_lower`
      : isNumber
        ? `__${sortBy}_num`
        : sortBy;

    const arr = filteredData.slice();
    arr.sort((a, b) => {
      const A = a[key];
      const B = b[key];
      if (A == null || B == null) return 0;
      if (A < B) return sortDirection === "asc" ? -1 : 1;
      if (A > B) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return arr;
  }, [filteredData, sortBy, sortDirection, columns]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, page, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));

  return (
    <div className={clsx("overflow-x-auto max-w-full", tableWidth, className)}>
      <div className="flex justify-end mb-2">
        <details className="relative">
          <summary className="cursor-pointer text-[--color-primary] hover:opacity-80 select-none">
            Столбцы
          </summary>
          <div className="absolute right-0 z-10 mt-2 min-w-[220px] rounded-xl border border-[--color-border] bg-[--color-block] p-3 shadow-lg">
            <div className="max-h-60 overflow-y-auto pr-1">
              {columns.map((c) => (
                <label key={c.accessor} className="flex items-center gap-2 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={!hiddenCols.has(c.accessor)}
                    onChange={() => toggleColumn(c.accessor)}
                  />
                  <span className="truncate">{c.header}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-between gap-2 pt-2">
              <button type="button" className="text-[--color-primary]" onClick={showAllColumns}>
                Показать все
              </button>
              <button type="button" className="text-[--color-primary]" onClick={hideAllColumns}>
                Свернуть все
              </button>
            </div>
          </div>
        </details>
      </div>
      <table className="min-w-full table-auto border border-[--color-border] rounded-xl overflow-hidden shadow-sm">
        <thead>
          <tr>
            {visibleColumns.map((col, index) => (
              <th
                key={index}
                className={clsx(
                  "bg-[rgb(var(--color-primary-rgb),0.08)] text-[--color-primary] font-medium px-4 py-2 text-sm select-none transition cursor-default",
                  "border-x border-[--color-border] shadow-sm text-center",
                  index === 0 && "first:rounded-tl-xl",
                  index === columns.length - 1 && "last:rounded-tr-xl",
                  col.headerClassName
                )}
                style={{
                  width: col.width,
                  minWidth: col.minWidth ?? defaultMinColWidth,
                  maxWidth: col.maxWidth,
                  whiteSpace: col.headerNoWrap ? "nowrap" : "normal",
                  wordBreak: col.headerNoWrap ? "keep-all" : "break-word",
                }}
              >
                <div className="flex flex-col items-center gap-1 w-full">
                  <div className="flex items-center justify-center gap-1 w-full">
                    <span>{col.header}</span>

                    {!col.noSort && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSort(col.accessor);
                        }}
                        className="ml-1 inline-flex items-center rounded p-1 hover:bg-[--color-border]/20"
                        aria-label={`Сортировать: ${col.header}`}
                        title="Сортировать"
                      >
                        {sortBy === col.accessor ? (
                          sortDirection === "asc" ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                        ) : (
                          <ArrowUpDown size={14} />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Фильтры */}
                  {!col.noFilter &&
                    (col.filterType === "select" || col.filterType === "text") && (
                      <FilterPopover
                        title={col.header}
                        options={uniqueValues[col.accessor] || []}
                        value={filters[col.accessor] || []}
                        onChange={(val) => handleFilterChange(col.accessor, val)}
                      />
                    )}

                  {!col.noFilter && col.filterType === "smartText" && (
                    <Input
                      type="text"
                      placeholder="Поиск..."
                      value={filters[col.accessor] || ""}
                      onChange={(e) =>
                        handleFilterChange(col.accessor, e.target.value)
                      }
                      className="w-full text-[--color-text] bg-[--color-block] border border-[--color-border] rounded-xl focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                    />
                  )}

                  {!col.noFilter && col.filterType === "date" && (
                    <div className="flex flex-col gap-1 w-full">
                      <div className="flex items-center gap-2">
                        <Input
                          type="date"
                          value={filters[`${col.accessor}_from`] || ""}
                          onChange={(e) =>
                            handleFilterChange(
                              col.accessor,
                              e.target.value,
                              "from"
                            )
                          }
                          className="flex-1 w-full text-[--color-text] bg-[--color-block] border border-[--color-border] rounded-xl focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                          placeholder="С"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="date"
                          value={filters[`${col.accessor}_to`] || ""}
                          onChange={(e) =>
                            handleFilterChange(
                              col.accessor,
                              e.target.value,
                              "to"
                            )
                          }
                          className="flex-1 w-full text-[--color-text] bg-[--color-block] border border-[--color-border] rounded-xl focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                          placeholder="По"
                        />
                      </div>
                    </div>
                  )}
                  {!col.noFilter && col.filterType === "number" && (
                    <div className="flex flex-col gap-1 w-full">
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          inputMode="numeric"
                          value={filters[`${col.accessor}_from`] ?? ""}
                          onChange={(e) => handleFilterChange(col.accessor, e.target.value, "from")}
                          className="flex-1 w-full text-[--color-text] bg-[--color-block] border border-[--color-border] rounded-xl focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          inputMode="numeric"
                          value={filters[`${col.accessor}_to`] ?? ""}
                          onChange={(e) => handleFilterChange(col.accessor, e.target.value, "to")}
                          className="flex-1 w-full text-[--color-text] bg-[--color-block] border border-[--color-border] rounded-xl focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                        />
                      </div>
                    </div>
                  )}
                  {!col.noFilter && col.filterType === "dynamicSelect" && (
                    <FilterPopover
                      title={col.header}
                      options={dynamicOptions[col.accessor] || []}
                      value={filters[col.accessor] || []}
                      onChange={(val) => handleFilterChange(col.accessor, val)}
                    />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="bg-[--color-block]">
          {paginatedData.map((row, rowIdx) => (
            <tr
              key={row.id ?? rowIdx}
              className="transition cursor-pointer hover:bg-[rgb(var(--color-secondary-rgb),0.5)]"
              onClick={() => onRowClick?.(row)}
            >
              {visibleColumns.map((col, colIdx) => (
                <td
                  key={colIdx}
                  className={clsx(
                    "border-t border-x border-[--color-border] text-[--color-text] text-sm px-4 py-2 text-center break-words whitespace-pre-line",
                    col.cellClassName
                  )}
                  style={{
                    width: col.width,
                    minWidth: col.minWidth ?? defaultMinColWidth,
                    maxWidth: col.maxWidth,
                  }}
                >
                  {renderCell(col, row, rowIdx)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Пагинация */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 py-3 text-[--color-primary] text-sm">
          <button
            className="px-3 py-1 rounded hover:bg-[--color-secondary]/10 disabled:opacity-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ←
          </button>
          <span>
            Страница {page} из {totalPages}
          </span>
          <button
            className="px-3 py-1 rounded hover:bg-[--color-secondary]/10 disabled:opacity-50"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
