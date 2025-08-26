import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Building2, Users2, Inbox, Send, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showBackButton, setShowBackButton] = useState(false);

  useEffect(() => {
    const isNotHome = location.pathname !== "/";
    const canGoBack = window.history.length > 2;
    setShowBackButton(isNotHome && canGoBack);
  }, [location.pathname]);

  const menuItems = [
    { label: "Наши организации", path: "/", icon: Building2 },
    { label: "Список контрагентов", path: "/counterparties", icon: Users2 },
    { label: "Входящие письма", path: "/inbox", icon: Inbox },
    { label: "Исходящие письма", path: "/outbox", icon: Send },
  ];

  return (
    <aside className="relative group transition-all duration-300 w-16 hover:w-64 border-r border-[var(--color-border)] flex flex-col bg-[var(--color-block)]">
      {/* Лого */}
      <div className="relative h-[120px] flex items-center justify-center">
        <img
          src="/resource/images/logo.png"
          alt="Лого"
          className="w-10 group-hover:w-36 transition-all duration-300"
        />
      </div>

      {/* Меню */}
      <div className="flex-1 overflow-auto px-2">
        <nav className="flex flex-col gap-2 pt-2">
          {menuItems.map(({ label, path, icon: Icon }, idx) => (
            <NavLink
              key={idx}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-2 py-1 rounded-md transition-all
                 text-[var(--color-text)]
                 hover:bg-[rgb(var(--color-secondary-rgb))/0.15]
                 ${isActive ? "bg-[rgb(var(--color-secondary-rgb))/0.2] font-semibold" : ""}
                 group-hover:justify-start justify-center`
              }
              title={label}
            >
              <Icon size={22} className="min-w-[28px]" />
              <span className="hidden group-hover:inline text-sm whitespace-nowrap">
                {label}
              </span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Назад */}
      {showBackButton && (
        <div className="p-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center group-hover:justify-start gap-2 w-full
                       px-2 py-1 rounded-md text-[var(--color-text)]
                       hover:bg-[rgb(var(--color-secondary-rgb))/0.12] transition"
          >
            <ArrowLeft size={22} />
            <span className="hidden group-hover:inline text-sm whitespace-nowrap">Назад</span>
          </button>
        </div>
      )}
    </aside>
  );
}
