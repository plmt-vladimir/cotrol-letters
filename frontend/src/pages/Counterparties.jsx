import { useEffect, useState } from "react";
import PageWrapper from "@/components/layout/PageWrapper";
import FilterableTable from "@/components/widgets/FilterableTable";
import Button from "@/components/UI/Button";
import Input from "@/components/UI/Input";
import ModalMessage from "@/components/UI/ModalMessage";
import api from "@/api/axios";

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 bg-black/40 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-[var(--color-block)] p-6 rounded-2xl shadow-xl w-full max-w-md border border-[var(--color-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-[var(--color-primary)]">{title}</h2>
          <button
            onClick={onClose}
            className="text-[var(--color-muted)] hover:text-[var(--color-text)]"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Counterparties() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({ name: "", inn: "", email: "" });

  const [msg, setMsg] = useState({
    open: false,
    mode: "notification",
    title: "",
    message: "",
    onCancel: () => setMsg((m) => ({ ...m, open: false })),
  });

  // ======= helpers =======
  const openModal = (row = null) => {
    setEditing(row);
    setForm(
      row
        ? { name: row.name ?? "", inn: row.inn ?? "", email: row.email ?? "" }
        : { name: "", inn: "", email: "" }
    );
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm({ name: "", inn: "", email: "" });
  };

  // ======= CRUD =======
  useEffect(() => {
    setItems([
      { id: 1, name: "ООО «Монолит»", inn: "7701234567", email: "info@monolit.ru" },
      { id: 2, name: "АО «СтальПоставка»", inn: "7807654321", email: "sales@steel.ru" },
      { id: 3, name: "ООО «Электросервис»", inn: "6902345678", email: "contact@electro.ru" },
      { id: 4, name: "ООО «ТверьГранд»", inn: "6909876543", email: "office@tvergrand.ru" },
    ]);
  }, []);

  const handleSave = () => {
    if (!form.name || !form.inn || !form.email) {
      setMsg({
        open: true,
        title: "Ошибка",
        message: "Заполните все поля",
        onCancel: () => setMsg((m) => ({ ...m, open: false })),
      });
      return;
    }

    if (editing?.id) {
      setItems((prev) =>
        prev.map((it) => (it.id === editing.id ? { ...it, ...form } : it))
      );
    } else {
      setItems((prev) => [
        ...prev,
        { ...form, id: prev.length ? prev[prev.length - 1].id + 1 : 1 },
      ]);
    }
    closeModal();
  };

  const handleDelete = (row) => {
    setItems((prev) => prev.filter((it) => it.id !== row.id));
  };

  // ======= columns =======
  const columns = [
    { header: "Название", accessor: "name", filterType: "smartText", minWidth: "14rem" },
    { header: "ИНН", accessor: "inn", filterType: "text", minWidth: "10rem" },
    { header: "E-mail", accessor: "email", filterType: "text", minWidth: "14rem" },
    {
      header: "Действия",
      accessor: "actions",
      noFilter: true,
      noSort: true,
      minWidth: "12rem",
      render: (_, row) => (
        <div className="flex justify-center gap-2">
          <Button
            className="px-3 py-1 text-sm"
            onClick={() => openModal(row)}
            disabled={loading}
          >
            Редактировать
          </Button>
          <Button
            className="px-3 py-1 text-sm"
            onClick={() => handleDelete(row)}
            disabled={loading}
          >
            Удалить
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageWrapper
      title="Список контрагентов"
      description="Пример таблицы с фильтрацией и заглушечными данными"
      maxWidth="default"
      actions={<Button onClick={() => openModal()}>Добавить контрагента</Button>}
    >
      <FilterableTable columns={columns} data={items} pageSize={10} onRowClick={openModal} />

      {/* Modal add/edit */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editing ? "Редактировать контрагента" : "Добавить контрагента"}
      >
        <div className="grid gap-3">
          <Input
            placeholder="Название организации"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            placeholder="ИНН (10 или 12 цифр)"
            value={form.inn}
            onChange={(e) => setForm({ ...form, inn: e.target.value })}
            inputMode="numeric"
          />
          <Input
            placeholder="E-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            type="email"
          />
        </div>
        <div className="flex justify-end mt-4">
          <Button onClick={handleSave} disabled={loading}>
            Сохранить
          </Button>
        </div>
      </Modal>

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
