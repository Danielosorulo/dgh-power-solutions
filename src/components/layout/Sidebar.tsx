// ═══════════════════════════════════════════════════════════════
// Sidebar — Navegación lateral colapsable.
// Reemplaza al NavBar superior. Estilos en src/styles/tokens.css.
// ═══════════════════════════════════════════════════════════════

import {
  IcoDashboard,
  IcoPlus,
  IcoEdit,
  IcoEye,
  IcoBolt,
  IcoHistory,
  IcoCopy,
} from "../shared/Icons";
import { LOGO_DGH_BASE64 } from "../../assets/logoBase64";

interface NavItem {
  view: string;
  label: string;
  Icon: (props: { size?: number }) => JSX.Element;
  badge?: string | number;
  group: "cotizaciones" | "catalogos" | "herramientas";
}

const NAV: NavItem[] = [
  { view: "dashboard", label: "Panel", Icon: IcoDashboard, group: "cotizaciones" },
  { view: "new-quote", label: "Nueva cotización", Icon: IcoPlus, group: "cotizaciones" },
  { view: "quote-edit", label: "Editor", Icon: IcoEdit, group: "cotizaciones" },
  { view: "quote-preview", label: "Vista previa", Icon: IcoEye, group: "cotizaciones" },
  { view: "catalog", label: "Catálogo", Icon: IcoBolt, group: "catalogos" },
  { view: "history", label: "Histórico", Icon: IcoHistory, group: "herramientas" },
  { view: "dedup", label: "Duplicados", Icon: IcoCopy, group: "herramientas" },
];

const GROUP_LABEL: Record<NavItem["group"], string> = {
  cotizaciones: "Cotizaciones",
  catalogos: "Catálogos",
  herramientas: "Herramientas",
};

interface SidebarProps {
  view: string;
  setView: (v: string) => void;
  currentFolio?: string;
  duplicadosCount?: number;
}

export function Sidebar({ view, setView, currentFolio, duplicadosCount }: SidebarProps) {
  const groups: NavItem["group"][] = ["cotizaciones", "catalogos", "herramientas"];

  return (
    <aside className="sidebar">
      <div className="sb-brand">
        <div className="sb-mark sb-mark-img" aria-label="DGH Power Solutions">
          <img src={LOGO_DGH_BASE64} alt="DGH" />
        </div>
        <div className="sb-word">
          <b>Cotizador DGH</b>
          <span>DGH Power Solutions</span>
        </div>
      </div>

      {groups.map((g) => (
        <div className="sb-section" key={g}>
          <div className="sb-section-title">{GROUP_LABEL[g]}</div>
          <nav className="sb-nav">
            {NAV.filter((n) => n.group === g).map((n) => {
              const isActive = view === n.view;
              const isEditor = n.view === "quote-edit";
              const isPreview = n.view === "quote-preview";
              // El editor / preview solo tienen sentido si hay folio activo.
              const disabled = (isEditor || isPreview) && !currentFolio;
              const badge =
                n.view === "dedup" && duplicadosCount && duplicadosCount > 0
                  ? duplicadosCount
                  : isEditor && currentFolio
                  ? currentFolio
                  : undefined;

              return (
                <button
                  key={n.view}
                  className={`sb-link ${isActive ? "active" : ""}`}
                  onClick={() => !disabled && setView(n.view)}
                  disabled={disabled}
                  style={disabled ? { opacity: 0.4, cursor: "not-allowed" } : undefined}
                >
                  <n.Icon size={16} />
                  <span>{n.label}</span>
                  {badge !== undefined && (
                    <span className="sb-badge mono">{badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      ))}

      <div className="sb-foot">
        <div className="sb-avatar">DG</div>
        <div className="sb-user">
          <b>Daniel García</b>
          <span>Coord. de Cotizaciones</span>
        </div>
      </div>
    </aside>
  );
}
