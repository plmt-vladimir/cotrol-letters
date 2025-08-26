import { useState } from "react";
import {
  Building2,
  MapPin,
  Users,
  Search,
  ClipboardList,
  Hammer,
  Layers,
  Ruler,
  ShieldCheck,
  User,
} from "lucide-react";

export default function SiteCard({ site, onDoubleClick }) {
  const [expanded, setExpanded] = useState(false);

  const handleDoubleClick = () => {
    if (onDoubleClick) onDoubleClick(site);
  };

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className="w-full max-w-xl bg-[--color-block] border border-[--color-border] rounded-2xl p-4 shadow-md transition hover:shadow-lg cursor-pointer text-[--color-text] flex flex-col justify-between"
    >
      <div>
        {/* Заголовок: Название и адрес площадки */}
        <div className="mb-2">
          <div className="flex items-center gap-2 text-lg font-bold">
            <Building2 size={20} />
            <span>{site.short_name || site.full_name}</span>
          </div>
          <div className="flex items-center gap-2 text-sm mt-1">
            <MapPin size={16} />
            <span>{site.address}</span>
          </div>
        </div>

        {/* Объекты и участки */}
        <div className="mb-3 text-sm space-y-3">
          {site.objects.map((obj) => (
            <div key={obj.id} className="space-y-1">
              <div className="font-semibold">
                {obj.full_name} ({obj.short_name})
              </div>
              {expanded && (
                <div className="flex items-center gap-2 text-sm text-[--color-muted]">
                  <MapPin size={14} />
                  <span>{obj.address}</span>
                </div>
              )}
              <div className="text-sm">
                {obj.zones?.length > 0 ? (
                  obj.zones.map((z) => `${z.name} (${z.code})`).join(", ")
                ) : (
                  <span className="text-[--color-muted]">нет участков</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Организации */}
        {expanded && (
          <div className="border-t border-[--color-border] pt-2 text-sm">
            <div className="flex items-center gap-2 font-medium mb-1">
              <Users size={16} />
              <span>Организации:</span>
            </div>
            <ul className="list-disc list-inside">
              {site.organizations.map((org, idx) => (
                <li key={idx} className="flex items-start gap-1">
                  <span className="flex items-center gap-1 font-semibold">
                    {getRoleIcon(org.role.code)} {org.role.name}:
                  </span>
                  <span>{org.name || "—"}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Подробнее / Скрыть */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          setExpanded((prev) => !prev);
        }}
        className="mt-4 text-sm flex items-center gap-1 justify-end hover:underline"
      >
        <Search size={16} />
        {expanded ? "Скрыть" : "Подробнее"}
      </div>
    </div>
  );
}

// Иконки Lucide по ролям
function getRoleIcon(code) {
  switch (code) {
    case "customer":
      return <ClipboardList size={14} className="text-[--color-primary]" />;
    case "contractor":
      return <Hammer size={14} className="text-[--color-primary]" />;
    case "generalContractor":
      return <Layers size={14} className="text-[--color-primary]" />;
    case "projectOrg":
      return <Ruler size={14} className="text-[--color-primary]" />;
    case "constructionControl":
      return <ShieldCheck size={14} className="text-[--color-primary]" />;
    default:
      return <User size={14} className="text-[--color-primary]" />;
  }
}
