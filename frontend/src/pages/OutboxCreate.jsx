import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageWrapper from "@/components/layout/PageWrapper";
import Button from "@/components/UI/Button";
import Input from "@/components/UI/Input";
import ModalMessage from "@/components/UI/ModalMessage";
import api from "@/api/axios";
import ComboBox from "@/components/UI/ComboBox";

const STATUS_OPTIONS = [
  { label: "В работе", value: "in_progress" },
  { label: "Отправлено", value: "sent" },
  { label: "Исполнено", value: "done" },
];

// ===== заглушки-справочники =====
const OUR_COMPANIES = [
  { value: 1, label: "ООО «Пальметто»" },
  { value: 2, label: "ООО «ТверьГранд»" },
  { value: 3, label: "ООО «ГК СтройПроект»" },
];

const COUNTERPARTIES = [
  { value: 101, label: "ООО «Монолит»" },
  { value: 102, label: "АО «СтальПоставка»" },
  { value: 103, label: "ООО «Электросервис»" },
];

const OBJECTS = [
  { value: "sunny-2", label: "Маревен Фуд» (корп. 2)" },
  { value: "aurora-1", label: "ДКС ТВерь ЭПК» (1 очередь)" },
  { value: "plant-ztm", label: "Завод ЗТМ — модернизация" },
];

export default function OutboxCreate() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    reg_date: new Date().toISOString().slice(0, 10),
    our_company: "",
    counterparty: "",
    counterparty_email: "",
    object_name: "",
    subject: "",
    signer: "",
    executor: "",
    status: "in_progress",
    exec_date: null,
    confidential: false,
    comment: "",
    file_url: "",
    // reply_to_in_number: "", // если нужно — можно тоже сделать ComboBox связки с IN
  });

  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [msg, setMsg] = useState({
    open: false,
    mode: "notification",
    title: "",
    message: "",
    onCancel: () => setMsg((m) => ({ ...m, open: false })),
  });

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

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
      form.our_company.trim() &&
      form.counterparty.trim() &&
      form.subject.trim()
    );
  }, [form]);

  const uploadFileIfAny = async () => {
    if (!file) return null;
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.post("/files/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res?.data?.url || res?.data?.file_url || null;
  };

  const handleSave = async () => {
    if (!isValid) {
      setMsg({
        open: true,
        title: "Проверьте поля",
        message: "Обязательные: Дата, Наша компания, Получатель, Тема.",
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
      await api.post("/outbox/", payload);

      navigate("/outbox");
    } catch {
      setMsg({
        open: true,
        title: "Сохранено локально",
        message:
          "Бэкенд недоступен. Для демонстрации запись сохранена локально, возвращаю в реестр.",
        onCancel: () => {
          setMsg((m) => ({ ...m, open: false }));
          navigate("/outbox", {
            state: {
              createdMock: {
                id: Date.now(),
                out_number: Math.floor(100 + Math.random() * 900),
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

  const handleCancel = () => navigate("/outbox");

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
      title="Создание исходящего письма"
      description="Заполните обязательные поля и сохраните запись"
      maxWidth="xl"
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleCancel}>Отмена</Button>
          <Button onClick={handleSave} disabled={saving || !isValid}>
            {saving ? "Сохранение..." : "Сохранить"}
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Блок 1 — Реквизиты */}
        <div className="rounded-2xl border border-[--color-border] p-4 bg-[--color-block]">
          <h3 className="text-[--color-primary] font-semibold mb-3">Реквизиты</h3>
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Дата регистрации/отправки *</span>
              <Input
                type="date"
                value={form.reg_date}
                onChange={(e) => setField("reg_date", e.target.value)}
              />
            </label>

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

            {/* Получатель — ComboBox */}
            <ComboBox
              label="Получатель *"
              options={COUNTERPARTIES}
              value={form.counterparty ? { label: form.counterparty } : null}
              onChange={(opt) => setField("counterparty", opt?.label ?? "")}
              placeholder='Напр. ООО «Монолит»'
              allowFreeText
              className="w-full"
            />

            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Email получателя</span>
              <Input
                type="email"
                value={form.counterparty_email}
                onChange={(e) => setField("counterparty_email", e.target.value)}
                placeholder="info@company.ru"
              />
            </label>

            {/* Объект — ComboBox */}
            <ComboBox
              label="Объект (опц.)"
              options={OBJECTS}
              value={form.object_name ? { label: form.object_name } : null}
              onChange={(opt) => setField("object_name", opt?.label ?? "")}
              placeholder='Напр. Маревен-фуд'
              allowFreeText
              className="w-full"
            />
          </div>
        </div>

        {/* Блок 2 — Содержание/ответственные */}
        <div className="rounded-2xl border border-[--color-border] p-4 bg-[--color-block]">
          <h3 className="text-[--color-primary] font-semibold mb-3">Содержание</h3>
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="text-sm text-[--color-muted]">Тема письма *</span>
              <textarea
                rows={5}
                className="w-full rounded-xl border border-[--color-border] bg-[--color-block] px-3 py-2"
                value={form.subject}
                onChange={(e) => setField("subject", e.target.value)}
                placeholder="Кратко опишите содержание"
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
