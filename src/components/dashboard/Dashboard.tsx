// ═══════════════════════════════════════════════════════════════
// Dashboard — Panel de control (catálogo único).
// ═══════════════════════════════════════════════════════════════

import type { Quote } from "../../types/quote";
import { fmtMXN } from "../../utils/currencyUtils";
import { calculateTotals, todayISO } from "../../utils/quoteUtils";
import { getLastBackupAt, daysSinceBackup } from "../../utils/backup";
import { IcoPlus, IcoHistory, IcoBolt, IcoCopy } from "../shared/Icons";
import { ECMCalculatorCard } from "./ECMCalculatorCard";

interface DashboardProps {
  stats: {
    total: number;
    activos: number;
    equipos: number;
    materiales: number;
    servicios: number;
    manoObra: number;
  };
  quotes: Quote[];
  cotizaciones: number;
  setView: (v: string) => void;
  setCurrentQuote: (q: Quote) => void;
}

function quoteTotal(q: Quote): number {
  return calculateTotals(q).total;
}

function formatHumanDate(iso: string): string {
  // iso esperado: YYYY-MM-DD
  const today = todayISO();
  if (iso === today) return "Hoy";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" }).format(d);
}

export function Dashboard({
  stats,
  quotes,
  cotizaciones,
  setView,
  setCurrentQuote,
}: DashboardProps) {
  const totalCotizado = quotes.reduce((sum, q) => sum + quoteTotal(q), 0);
  const recientes = [...quotes].slice(-5).reverse();
  const diasRespaldo = daysSinceBackup(getLastBackupAt());
  const pedirRespaldo = quotes.length > 0 && (diasRespaldo === null || diasRespaldo >= 14);

  return (
    <div className="page">
      <div className="page-narrow">
        {/* Page head */}
        <div className="page-head">
          <div>
            <h1>Panel de Control</h1>
            <p className="sub">
              {cotizaciones === 0
                ? "Aún no tienes cotizaciones. Empieza creando la primera."
                : `${cotizaciones} cotizaciones registradas`}
            </p>
          </div>
          <div className="page-head-actions">
            <button className="btn btn-secondary" onClick={() => setView("history")}>
              <IcoHistory size={14} /> Histórico
            </button>
            <button className="btn btn-primary" onClick={() => setView("new-quote")}>
              <IcoPlus size={14} /> Nueva cotización
            </button>
          </div>
        </div>

        {pedirRespaldo && (
          <div
            role="status"
            className="card card-pad"
            style={{ marginBottom: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", borderColor: "var(--warn)" }}
          >
            <span style={{ fontSize: 13, flex: 1, minWidth: 220 }}>
              {diasRespaldo === null
                ? "Aún no has descargado un respaldo. Tus cotizaciones solo viven en este navegador."
                : `Tu último respaldo fue hace ${diasRespaldo} días.`}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => setView("backup")}>
              Ir a Respaldo
            </button>
          </div>
        )}

        {/* KPI grid */}
        <div className="kpi-grid">
          <KpiCard
            label="Cotizaciones totales"
            value={String(cotizaciones)}
            sub={cotizaciones > 0 ? "registradas" : "Sin registros"}
          />
          <KpiCard
            label="Monto cotizado"
            value={fmtMXN(totalCotizado).replace(" MXN", "")}
            sub="acumulado todas las cotizaciones"
          />
          <KpiCard
            label="Catálogo"
            value={String(stats.activos)}
            sub={`${stats.equipos} eq · ${stats.materiales} mat · ${stats.servicios} srv · ${stats.manoObra} mo`}
          />
        </div>

        {/* ECM Calculator */}
        <div style={{ marginBottom: 24 }}>
          <ECMCalculatorCard />
        </div>

        {/* Grid: recientes + acciones */}
        <div className="dash-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
          {/* Últimas cotizaciones */}
          <div className="card">
            <div className="card-head">
              <h3>Últimas cotizaciones</h3>
              <div className="right">
                <button className="btn btn-ghost btn-sm" onClick={() => setView("history")}>
                  Ver todas
                </button>
              </div>
            </div>
            {recientes.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "var(--fg-3)", fontSize: 13 }}>
                No hay cotizaciones aún. Crea la primera para empezar.
              </div>
            ) : (
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ width: 100 }}>Folio</th>
                    <th>Cliente · Proyecto</th>
                    <th className="num">Monto</th>
                    <th style={{ width: 80 }}>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {recientes.map((q) => (
                    <tr
                      key={q.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setCurrentQuote(q);
                        setView("quote-edit");
                      }}
                    >
                      <td className="mono" style={{ fontSize: 12 }}>{q.folio}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{q.cliente || "Sin cliente"}</div>
                        <div style={{ fontSize: 12, color: "var(--fg-3)" }}>
                          {q.proyecto || "—"}
                        </div>
                      </td>
                      <td className="num mono">{fmtMXN(quoteTotal(q)).replace(" MXN", "")}</td>
                      <td style={{ color: "var(--fg-3)", fontSize: 12 }}>
                        {formatHumanDate(q.fecha)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Acciones rápidas */}
          <div className="card">
            <div className="card-head">
              <h3>Accesos rápidos</h3>
            </div>
            <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 4 }}>
              <QuickLink Icon={IcoBolt} label="Catálogo" onClick={() => setView("catalog")} />
              <QuickLink Icon={IcoHistory} label="Histórico completo" onClick={() => setView("history")} />
              <QuickLink Icon={IcoCopy} label="Respaldo" onClick={() => setView("backup")} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Subcomponentes ──────────────────────────────────────────

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="kpi">
      <div className="kpi-head">
        <span>{label}</span>
      </div>
      <div className="kpi-val mono">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

function QuickLink({
  Icon,
  label,
  onClick,
}: {
  Icon: (props: { size?: number }) => JSX.Element;
  label: string;
  onClick: () => void;
}) {
  return (
    <button className="sb-link" onClick={onClick} style={{ width: "100%" }}>
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );
}
