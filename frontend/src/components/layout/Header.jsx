import { useEffect, useState } from "react";
import { LogOut, Sun, Moon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { applyTheme } from "@/utils/theme";
import api from "@/api/axios";

export default function Header() {
  const { user, logout, setUser } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = async () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    applyTheme(next);
    localStorage.setItem("theme", next);

    if (user?.id) {
      try {
        await api.patch(`/users/${user.id}`, { theme: next });
        const updatedUser = { ...user, theme: next };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
      } catch (e) {
        console.error("Не удалось сохранить тему в БД", e);
      }
    }
  };

  return (
    <header className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-[var(--color-primary)] px-4 py-3 shadow-sm">
      <div className="flex justify-between items-center text-sm">
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold whitespace-nowrap">
            Пользователь: {user?.name || "—"}
          </span>
          <span className="italic text-xs whitespace-nowrap">
            Роль: {user?.role || "—"}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1 text-xs border border-[var(--color-primary)] rounded-full px-3 py-1 transition hover:bg-[rgb(var(--color-secondary-rgb))/0.1]"
            title="Переключить тему"
          >
            {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
            {theme === "dark" ? "Тёмная" : "Светлая"}
          </button>

          <button
            onClick={logout}
            className="flex items-center gap-2 px-3 py-1 rounded-md border border-[var(--color-primary)] text-[var(--color-primary)] text-xs transition hover:bg-[rgb(var(--color-secondary-rgb))/0.1]"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Выйти</span>
          </button>
        </div>
      </div>
    </header>
  );
}
