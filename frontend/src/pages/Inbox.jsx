import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/layout/PageWrapper";
import Button from "@/components/UI/Button";
import FilterableTable from "@/components/widgets/FilterableTable";
import { FileDown, Shield, Eye } from "lucide-react";
// import api from "@/api/axios"; // подключим, когда будет бэкенд

const STATUS_OPTIONS = [
  { label: "В работе", value: "in_progress" },
  { label: "Исполнено", value: "done" },
];

export default function Inbox() {
  const navigate = useNavigate();

  // ======= ВРЕМЕННЫЕ ДАННЫЕ ДЛЯ ДЕМО =======
  const [rows, setRows] = useState([
    {
      id: 101,
      in_number: 1,
      reg_date: "2025-08-20",
      counterparty: "ООО «Монолит»",
      cp_out_number: "Исх-77",
      cp_out_date: "2025-08-19",
      our_company: "ООО «Пальметто»",
      object_name: "ЖК «Солнечный» (корп. 2)",
      subject: "Запрос КП по ЖБИ",
      signer: "Иванов И.И.",
      executor: "Петров П.П.",
      status: "in_progress",
      exec_date: null,
      file_url: "in-1.pdf",
      reply_to_out_id: null,
      reply_to_out_number: null,
      comment: "",
      confidential: false,
    },
    {
      id: 102,
      in_number: 2,
      reg_date: "2025-08-22",
      counterparty: "АО «СтальПоставка»",
      cp_out_number: "СП-321",
      cp_out_date: "2025-08-21",
      our_company: "ООО «ТверьГранд»",
      object_name: "",
      subject: "Отгрузка металлопроката",
      signer: "Пупкин В.В.",
      executor: "Сидоров С.С.",
      status: "done",
      exec_date: "2025-08-23",
      file_url: "in-2.docx",
      reply_to_out_id: 9001,
      reply_to_out_number: "OUT-15",
      comment: "Согласовано",
      confidential: true,
    },
  ]);
  const [loading, setLoading] = useState(false);

  // ======= ПРИМЕР ЗАГРУЗКИ С БЭКА (позже раскомментируем) =======
  // useEffect(() => {
  //   setLoading(true);
  //   api.get("/inbox")
  //     .then((res) => setRows(res.data))
  //     .catch(() => setRows([]))
  //     .finally(() => setLoading(false));
  // }, []);

  const goToCreate = () => {
    navigate("/inbox/create");
  };

  const goToRow = (row) => {
    navigate(`/inbox/${row.id}`, { state: { id: row.id } });
  };

  // при смене статуса — если «Исполнено», ставим дату исполнения
  const handleStatusChange = (rowId, nextVal) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? {
              ...r,
              status: nextVal,
              exec_date: nextVal === "done" ? new Date().toISOString().slice(0, 10) : null,
            }
          : r
      )
    );
    // api.patch(`/inbox/${rowId}`, { status: nextVal })...
  };

  const columns = useMemo(
    () => [
      { header: "IN №", accessor: "in_number", filterType: "number", minWidth: "6rem" },
      { header: "Дата рег.", accessor: "reg_date", filterType: "date", minWidth: "9rem" },
      { header: "Контрагент", accessor: "counterparty", filterType: "text", minWidth: "14rem" },
      { header: "Исх. № контрагента", accessor: "cp_out_number", filterType: "text", minWidth: "10rem" },
      { header: "Исх. дата контрагента", accessor: "cp_out_date", filterType: "date", minWidth: "9rem" },
      { header: "Наша компания", accessor: "our_company", filterType: "text", minWidth: "12rem" },
      { header: "Объект (опц.)", accessor: "object_name", filterType: "smartText", minWidth: "14rem", noSort: true },
      {
        header: "Содержание (кратко)",
        accessor: "subject",
        filterType: "smartText",
        expandable: true,
        clampLines: 2,
        minWidth: "18rem",
        noSort: true,
      },
      { header: "Подписант", accessor: "signer", filterType: "text", minWidth: "10rem" },
      { header: "Исполнитель", accessor: "executor", filterType: "text", minWidth: "10rem" },
      {
        header: "Статус",
        accessor: "status",
        filterType: "dynamicSelect",
        minWidth: "10rem",
        noSort: true,
        render: (val, row) => (
          <select
            className="border border-[--color-border] rounded px-2 py-1 text-sm bg-[--color-block]"
            value={val}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            disabled={loading}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        ),
      },
      { header: "Дата исполнения", accessor: "exec_date", filterType: "date", minWidth: "9rem" },
      {
        header: "Файл",
        accessor: "file_url",
        noFilter: true,
        noSort: true,
        minWidth: "7rem",
        render: (val) =>
          val ? (
            <a
              href={`/api/files/${encodeURIComponent(val)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[--color-primary] hover:underline"
              onClick={(e) => e.stopPropagation()}
              title="Открыть файл"
            >
              <FileDown size={16} />
              Открыть
            </a>
          ) : (
            <span className="text-gray-400 italic">—</span>
          ),
      },
      {
        header: "В ответ на (OUT)",
        accessor: "reply_to_out_number",
        filterType: "text",
        minWidth: "10rem",
        render: (val, row) =>
          row.reply_to_out_id && val ? (
            <button
              className="text-[--color-primary] underline underline-offset-2"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/outbox/${row.reply_to_out_id}`);
              }}
              title="Открыть исходящее"
            >
              {val}
            </button>
          ) : (
            "—"
          ),
      },
      // комментарий храним, но не показываем в таблице — можно открыть в карточке
    ],
    [loading, navigate]
  );

  return (
    <PageWrapper
      title="Входящие письма"
      description="Реестр входящей корреспонденции группы компаний"
      actions={<Button onClick={goToCreate}>Зарегистрировать</Button>}
    >
      <FilterableTable
        columns={columns}
        data={rows}
        pageSize={25}
        dynamicOptions={{
          status: STATUS_OPTIONS, 
        }}
        onRowClick={goToRow}
      />
    </PageWrapper>
  );
}
