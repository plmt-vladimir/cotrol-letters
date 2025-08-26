import { useState } from "react";
import { Building2, MapPin, Users, ChevronDown, ChevronUp } from "lucide-react";

export default function SiteCard({ site, onDoubleClick }) {
  const [expanded, setExpanded] = useState(false);

  const handleDoubleClick = () => {
    if (onDoubleClick) onDoubleClick(site);
  };

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className="w-full max-w-xl bg-[--color-block] border border-[--color-border] rounded-2xl p-4 shadow-md transition hover:shadow-lg cursor-pointer"
    >
      {/* Header: Название и адрес */}
      <div className="mb-2">
        <div className="flex items-center gap-2 text-lg font-bold text-[--color-primary]">
          <Building2 size={20} />
          <span>{site.short_name || site.full_name}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[--color-muted] mt-1">
          <MapPin size={16} />
          <span>{site.address || "Адрес не указан"}</span>
        </div>
      </div>

      {/* Объекты и участки */}
      <div className="mb-3 text-sm text-[--color-text] space-y-1">
        {site.objects.map((obj) => (
          <div key={obj.id}>
            <strong className="text-[--color-primary]">{obj.label}:</strong>{" "}
            {obj.zones && obj.zones.length > 0 ? (
              obj.zones.map((z) => `${z.name} (${z.code})`).join(", ")
            ) : (
              <span className="text-[--color-muted]">нет участков</span>
            )}
          </div>
        ))}
      </div>

      {/* Организации */}
      {expanded && (
        <div className="border-t border-[--color-border] pt-2 text-sm text-[--color-text]">
          <div className="flex items-center gap-2 font-medium mb-1 text-[--color-primary]">
            <Users size={16} /> Организации:
          </div>
          <ul className="list-disc list-inside space-y-1">
            {site.organizations.map((org, idx) => (
              <li key={idx}>
                <span className="font-semibold">
                  {getRoleIcon(org.role.code)} {org.role.name}:
                </span>{" "}
                {org.name || "—"}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Подробнее / Скрыть */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          setExpanded((prev) => !prev);
        }}
        className="mt-4 text-sm text-[--color-primary] flex items-center gap-1 justify-end hover:underline"
      >
        {expanded ? (
          <>
            <ChevronUp size={16} /> Скрыть
          </>
        ) : (
          <>
            <ChevronDown size={16} /> Подробнее
          </>
        )}
      </div>
    </div>
  );
}

function getRoleIcon(code) {
  switch (code) {
    case "customer":
      return "📋";
    case "contractor":
      return "🏗️";
    case "generalContractor":
      return "🧱";
    case "projectOrg":
      return "📐";
    case "constructionControl":
      return "🕵️";
    default:
      return "👤";
  }
}
