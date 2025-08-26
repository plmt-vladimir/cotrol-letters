import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/layout/PageWrapper";
import Button from "@/components/UI/Button";
import Input from "@/components/UI/Input";
import ModalMessage from "@/components/UI/ModalMessage";
import api from "@/api/axios";
import ComboBox from "@/components/UI/ComboBox"; 

const STATUS_OPTIONS = [
  { label: "В работе", value: "in_progress" },
  { label: "Исполнено", value: "done" },
];

// Заглушечные справочники (можешь потом заменить на загрузку с /companies и /counterparties)
const OUR_COMPANIES = [
  { value: 1, label: "ООО «Пальметто»" },
  { value: 2, label: "ООО «ТверьГранд»" },
  { value: 3, label: "ООО «ГК СтройПроект»" },
];

const COUNTERPARTIES = [
  { value: 101, label: "ООО «Монолит»", inn: "7701234567" },
  { value: 102, label: "АО «СтальПоставка»", inn: "7807654321" },
  { value: 103, label: "ООО «Электросервис»", inn: "6902345678" },
];

export default function InboxCreate() {
  const navigate = useNavigate();

  // ====== форма ======
  const [form, setForm] = useState({
    reg_date: new Date().toISOString().slice(0, 10),
    counterparty: "",
    cp_out_number: "",
    cp_out_date: "",
    our_company: "",
    object_name: "",
    subject: "",
    signer: "",
    executor: "",
    status: "in_progress",
    exec_date: null,
    comment: "",
    confidential: false,
    file_url: "",
  });

  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  // ====== сообщения ======
  const [msg, setMsg] = useState({
    open: false,
    mode: "notification",
    title: "",
    message: "",
    onCancel: () => setMsg((m) => ({ ...m, open: false })),
  });

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  // При выборе статуса «Исполнено» — автопроставляем exec_date
  useEffect(() => {
    if (form.status === "done" && !form.exec_date) {
      setField("exec_date", new Date().toISOString().slice(0, 10));
    }
    if (form.status !== "done" && form.exec_date) {
      setField("exec_date", null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.status]);

  const isValid = useMemo(() => {
    return (
      form.reg_date &&
      form.counterparty.trim() &&
      form.our_company.trim() &&
      form.subject.trim()
    );
  }, [form]);

  // ====== загрузка файла (опционально) ======
  const uploadFileIfAny = async () => {
    if (!file) return null;
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.post("/files/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res?.data?.url || res?.data?.file_url || null;
  };

  // ====== сохранение ======
  const handleSave = async () => {
    if (!isValid) {
      setMsg({
        open: true,
        title: "Проверьте поля",
        message: "Обязательные: Дата регистрации, Контрагент, Наша компания, Содержание.",
        onCancel: () => setMsg((m) => ({ ...m, open: false })),
      });
      return;
    }

    setSaving(true);
    try {
      let fileUrl = form.file_url;
      if (file) {
        try {
          const uploaded = await uploadFileIfAny();
          if (uploaded) fileUrl = uploaded;
        } catch {
          setMsg({
            open: true,
            title: "Файл не загружен",
            message: "Не удалось загрузить файл. Письмо будет сохранено без файла.",
            onCancel: () => setMsg((m) => ({ ...m, open: false })),
          });
        }
      }

      const payload = { ...form, file_url: fileUrl };
      await api.post("/inbox/", payload);

      navigate("/inbox");
    } catch {
      setMsg({
        open: true,
        title: "Сохранено локально",
        message:
          "Бэкенд недоступен. Для демонстрации запись сохранена локально, возвращаю в реестр.",
        onCancel: () => {
          setMsg((m) => ({ ...m, open: false }));
          navigate("/inbox", {
            state: {
              createdMock: {
                id: Date.now(),
                in_number: Math.floor(Math.random() * 1000),
                ...form,
              },
            },
          });
        },
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => navigate("/inbox");

  // Ctrl+S / Esc
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving) handleSave();
      }
      if (e.key === "Escape") handleCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saving, form]);

  return (
    <PageWrapper
      title="Регистрация входящего письма"
      description="Заполните обязательные поля и сохраните запись"
      maxWidth="xl"
      actions={
        <div className="flex gap-2">
          <Button onClick={handleCancel} variant="secondary">Отмена</Button>
          <Button onClick={handleSave} disabled={saving || !isValid}>
            {saving ? "Сохранение..." : "Сохранить"}
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Блок 1: Реквизиты */}
        <div className="rounded-2xl border border-[--color-border] p-4 bg-[--color-block]">
          <h3 className="text-[--color-primary] font-semibold mb-3">Реквизиты</h3>
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Дата регистрации *</span>
              <Input
                type="date"
                value={form.reg_date}
                onChange={(e) => setField("reg_date", e.target.value)}
              />
            </label>

            {/* Контрагент — ComboBox */}
            <ComboBox
              label="Контрагент *"
              options={COUNTERPARTIES}
              value={form.counterparty ? { label: form.counterparty } : null}
              onChange={(opt) => setField("counterparty", opt?.label ?? "")}
              placeholder='Напр. ООО «Монолит»'
              allowFreeText
              className="w-full"
            />

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1">
                <span className="text-sm text-[--color-muted]">Исх. № контрагента</span>
                <Input
                  value={form.cp_out_number}
                  onChange={(e) => setField("cp_out_number", e.target.value)}
                  placeholder="Напр. Исх-77"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-sm text-[--color-muted]">Исх. дата контрагента</span>
                <Input
                  type="date"
                  value={form.cp_out_date}
                  onChange={(e) => setField("cp_out_date", e.target.value)}
                />
              </label>
            </div>

            {/* Наша компания — ComboBox */}
            <ComboBox
              label="Наша компания *"
              options={OUR_COMPANIES}
              value={form.our_company ? { label: form.our_company } : null}
              onChange={(opt) => setField("our_company", opt?.label ?? "")}
              placeholder='Напр. ООО «Пальметто»'
              allowFreeText
              className="w-full"
            />

            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Объект (опц.)</span>
              <Input
                value={form.object_name}
                onChange={(e) => setField("object_name", e.target.value)}
                placeholder='Напр. ЖК «Солнечный» (корп. 2)'
              />
            </label>
          </div>
        </div>

        {/* Блок 2: Содержание и ответственные */}
        <div className="rounded-2xl border border-[--color-border] p-4 bg-[--color-block]">
          <h3 className="text-[--color-primary] font-semibold mb-3">Содержание</h3>
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Содержание (кратко) *</span>
              <textarea
                rows={5}
                className="w-full rounded-xl border border-[--color-border] bg-[--color-block] px-3 py-2"
                value={form.subject}
                onChange={(e) => setField("subject", e.target.value)}
                placeholder="Коротко опишите суть письма"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1">
                <span className="text-sm text-[--color-muted]">Подписант</span>
                <Input
                  value={form.signer}
                  onChange={(e) => setField("signer", e.target.value)}
                  placeholder="ФИО"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-sm text-[--color-muted]">Исполнитель</span>
                <Input
                  value={form.executor}
                  onChange={(e) => setField("executor", e.target.value)}
                  placeholder="ФИО"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1">
                <span className="text-sm text-[--color-muted]">Статус</span>
                <select
                  className="border border-[--color-border] rounded-xl px-3 py-2 bg-[--color-block]"
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1">
                <span className="text-sm text-[--color-muted]">Дата исполнения</span>
                <Input
                  type="date"
                  value={form.exec_date ?? ""}
                  onChange={(e) => setField("exec_date", e.target.value || null)}
                  disabled={form.status !== "done"}
                />
              </label>
            </div>

            <div className="flex items-center gap-3">
              <input
                id="confid"
                type="checkbox"
                checked={form.confidential}
                onChange={(e) => setField("confidential", e.target.checked)}
              />
              <label htmlFor="confid" className="text-sm">Конфиденциально (доступ «только 4»)</label>
            </div>

            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Комментарий</span>
              <Input
                value={form.comment}
                onChange={(e) => setField("comment", e.target.value)}
                placeholder="Опционально"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Файл (PDF/DOC и т.п.)</span>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="text-sm"
              />
            </label>
          </div>
        </div>
      </div>

      <ModalMessage
        open={msg.open}
        mode={msg.mode}
        title={msg.title}
        message={msg.message}
        onCancel={msg.onCancel}
      />
    </PageWrapper>
  );
}
