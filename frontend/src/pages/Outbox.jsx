import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/layout/PageWrapper";
import Button from "@/components/UI/Button";
import FilterableTable from "@/components/widgets/FilterableTable";
import { FileDown, Shield, Eye } from "lucide-react";

const STATUS_OPTIONS = [
  { label: "В работе", value: "in_progress" },
  { label: "Отправлено", value: "sent" },
  { label: "Исполнено", value: "done" },
];

export default function Outbox() {
  const navigate = useNavigate();

  // ======= ВРЕМЕННЫЕ ДАННЫЕ ДЛЯ ДЕМО =======
  const [rows, setRows] = useState([
    {
      id: 201,
      out_number: 15,                 // OUT сквозной номер
      reg_date: "2025-08-21",         // дата регистрации/отправки
      our_company: "ООО «Пальметто»", // отправитель (наша компания)
      counterparty: "ООО «Монолит»",  // получатель
      counterparty_email: "info@monolit.ru",
      object_name: "ЖК «Солнечный» (корп. 2)",
      subject: "Ответ на запрос КП",
      signer: "Иванов И.И.",          // подписант (опц.)
      executor: "Петров П.П.",        // ответственный/исполнитель (опц.)
      status: "sent",
      exec_date: null,                 // дата исполнения (авто при done)
      confidential: false,             // «только 4-й уровень»
      file_url: "out-15.pdf",
      reply_to_in_id: 101,             // связь «в ответ на» входящее
      reply_to_in_number: "IN-1",
      comment: "",
    },
    {
      id: 202,
      out_number: 16,
      reg_date: "2025-08-23",
      our_company: "ООО «ТверьГранд»",
      counterparty: "АО «СтальПоставка»",
      counterparty_email: "sales@steel.example",
      object_name: "",
      subject: "Подтверждение оплаты",
      signer: "Пупкин В.В.",
      executor: "Сидоров С.С.",
      status: "done",
      exec_date: "2025-08-24",
      confidential: true,
      file_url: "out-16.docx",
      reply_to_in_id: null,
      reply_to_in_number: null,
      comment: "Согласовано",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const goToCreate = () => {
    navigate("/outbox/create");
  };

  const goToRow = (row) => {
    navigate(`/outbox/${row.id}`, { state: { id: row.id } });
  };

  // При смене статуса — если «Исполнено», проставляем дату исполнения; если другой — очищаем
  const handleStatusChange = (rowId, nextVal) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? {
              ...r,
              status: nextVal,
              exec_date:
                nextVal === "done"
                  ? new Date().toISOString().slice(0, 10)
                  : null,
            }
          : r
      )
    );
    // TODO: api.patch(`/outbox/${rowId}`, { status: nextVal })
  };

  const columns = useMemo(
    () => [
      { header: "OUT №", accessor: "out_number", filterType: "number", minWidth: "6rem" },
      { header: "Дата рег./отпр.", accessor: "reg_date", filterType: "date", minWidth: "9rem" },

      { header: "Наша компания (отправитель)", accessor: "our_company", filterType: "text", minWidth: "14rem" },
      { header: "Получатель", accessor: "counterparty", filterType: "text", minWidth: "14rem" },
      { header: "Email получателя", accessor: "counterparty_email", filterType: "text", minWidth: "14rem" },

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
        header: "Конф.",
        accessor: "confidential",
        filterType: "select",
        minWidth: "6rem",
        render: (val) => (
          <div className="flex items-center justify-center gap-1">
            {val ? <Shield size={16} /> : <Eye size={16} />}
            <span className="text-xs">{val ? "только 4" : "всем"}</span>
          </div>
        ),
      },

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
        header: "В ответ на (IN)",
        accessor: "reply_to_in_number",
        filterType: "text",
        minWidth: "10rem",
        render: (val, row) =>
          row.reply_to_in_id && val ? (
            <button
              className="text-[--color-primary] underline underline-offset-2"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/inbox/${row.reply_to_in_id}`);
              }}
              title="Открыть входящее"
            >
              {val}
            </button>
          ) : (
            "—"
          ),
      },
    ],
    [loading, navigate]
  );

  return (
    <PageWrapper
      title="Исходящие письма"
      description="Реестр исходящей корреспонденции группы компаний"
      actions={<Button onClick={goToCreate}>Создать письмо</Button>}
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
