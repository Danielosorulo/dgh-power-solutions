// ═══════════════════════════════════════════════════════════════
// Topbar — Barra superior con breadcrumbs, folio y acciones.
// ═══════════════════════════════════════════════════════════════

import type { ReactNode } from "react";
import { IcoSidebar, IcoSun, IcoMoon, IcoChevron } from "../shared/Icons";
import type { Theme } from "../../hooks/useTheme";

interface TopbarProps {
  breadcrumbs: string[];
  folio?: string | undefined;
  folioBadge?: string | undefined; // "CDC" / "MT"
  collapsed: boolean;
  onToggleSidebar: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  actions?: ReactNode;
}

export function Topbar({
  breadcrumbs,
  folio,
  folioBadge,
  collapsed,
  onToggleSidebar,
  theme,
  onToggleTheme,
  actions,
}: TopbarProps) {
  return (
    <header className="topbar">
      <button
        className="iconbtn"
        onClick={onToggleSidebar}
        aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
        title="Sidebar"
      >
        <IcoSidebar size={16} />
      </button>

      <div className="crumbs">
        {breadcrumbs.map((c, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            {i > 0 && (
              <span className="sep" aria-hidden>
                <IcoChevron size={12} />
              </span>
            )}
            {i === breadcrumbs.length - 1 ? <b>{c}</b> : <span>{c}</span>}
          </span>
        ))}
      </div>

      {folio && (
        <span className="tb-folio">
          <span className="tb-status-dot" />
          <b>{folio}</b>
          {folioBadge && (
            <>
              {" "}
              · <span style={{ fontWeight: 500 }}>{folioBadge}</span>
            </>
          )}
        </span>
      )}

      <div className="tb-spacer" />

      {actions}

      <button
        className="iconbtn"
        onClick={onToggleTheme}
        aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
      >
        {theme === "dark" ? <IcoSun size={16} /> : <IcoMoon size={16} />}
      </button>
    </header>
  );
}
