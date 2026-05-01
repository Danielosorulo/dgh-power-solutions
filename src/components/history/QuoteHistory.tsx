// ═══════════════════════════════════════════════════════════════
// QuoteHistory — Histórico (catálogo único).
// ═══════════════════════════════════════════════════════════════

import { useMemo, useState } from "react";
import type { Quote } from "../../types/quote";
import { fmtMXN } from "../../utils/currencyUtils";
import { calculateTotals } from "../../utils/quoteUtils";
import { IcoPlus, IcoEdit, IcoEye, IcoCopy, IcoSearch } from "../shared/Icons";

interface QuoteHistoryProps {
  quotes: Quote[];
  onEdit: (q: Quote) => void;
  onPreview: (q: Quote) => void;
  onDuplicate: (q: Quote) => void;
  onDelete: (id: string) => void;
  setView: (v: string) => void;
}

function quoteTotal(q: Quote): number {
  return calculateTotals(q).total;
}

export function QuoteHistory({
  quotes,
  onEdit,
  onPreview,
  onDuplicate,
  onDelete,
  setView,
}: QuoteHistoryProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();
    return quotes
      .filter((q) => {
        if (!s) return true;
        return (
          q.folio.toLowerCase().includes(s) ||
          (q.cliente || "").toLowerCase().includes(s) ||
          (q.proyecto || "").toLowerCase().includes(s)
        );
      })
      .reverse(); // últimas primero
  }, [quotes, search]);

  const totalMonto = useMemo(
    () => filtered.reduce((sum, q) => sum + quoteTotal(q), 0),
    [filtered]
  );

  // Estado vacío inicial (sin cotizaciones registradas en absoluto)
  if (quotes.length === 0) {
    return (
      <div className="page">
        <div className="page-narrow">
          <div className="page-head">
            <div>
              <h1>Histórico</h1>
              <p className="sub">Aún no tienes cotizaciones guardadas.</p>
            </div>
            <div className="page-head-actions">
              <button className="btn btn-primary" onClick={() => setView("new-quote")}>
                <IcoPlus size={14} /> Nueva cotización
              </button>
            </div>
          </div>
          <div
            className="card"
            style={{
              padding: 60,
              textAlign: "center",
              color: "var(--fg-3)",
              fontSize: 14,
            }}
          >
            Crea tu primera cotización para empezar a ver el histórico aquí.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-narrow">
        <div className="page-head">
          <div>
            <h1>Histórico</h1>
            <p className="sub">
              {filtered.length} de {quotes.length} cotizaciones · {fmtMXN(totalMonto)} en total
            </p>
          </div>
          <div className="page-head-actions">
            <button className="btn btn-primary" onClick={() => setView("new-quote")}>
              <IcoPlus size={14} /> Nueva cotización
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div
          className="card"
          style={{
            padding: 12,
            marginBottom: 14,
            display: "flex",
            gap: 8,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flex: 1,
              minWidth: 240,
              padding: "0 10px",
              height: 34,
              border: "1px solid var(--border)",
              borderRadius: 7,
              background: "var(--bg-2)",
            }}
          >
            <IcoSearch size={14} />
            <input
              placeholder="Buscar por folio, cliente o proyecto…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1,
                border: "none",
                background: "transparent",
                outline: "none",
                fontSize: 13,
                color: "var(--fg)",
              }}
            />
          </div>
        </div>

        {/* Tabla */}
        <div className="card" style={{ overflow: "hidden" }}>
          {filtered.length === 0 ? (
            <div
              style={{
                padding: 48,
                textAlign: "center",
                color: "var(--fg-3)",
                fontSize: 13,
              }}
            >
              No hay resultados para esos filtros.
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ width: 110 }}>Folio</th>
                    <th>Cliente · Proyecto</th>
                    <th style={{ width: 200 }}>Detalle</th>
                    <th className="num" style={{ width: 140 }}>Monto</th>
                    <th style={{ width: 100 }}>Fecha</th>
                    <th style={{ width: 130 }} />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((q) => (
                    <tr key={q.id}>
                      <td className="mono" style={{ fontSize: 12, fontWeight: 500 }}>
                        {q.folio}
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{q.cliente || "Sin cliente"}</div>
                        <div style={{ fontSize: 12, color: "var(--fg-3)" }}>
                          {q.proyecto || "—"}
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: "var(--fg-3)" }}>
                        {q.tension} · {q.tipoInstalacion}
                      </td>
                      <td className="num mono">{fmtMXN(quoteTotal(q)).replace(" MXN", "")}</td>
                      <td style={{ color: "var(--fg-3)", fontSize: 12 }}>{q.fecha}</td>
                      <td>
                        <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                          <button
                            className="iconbtn"
                            onClick={() => onEdit(q)}
                            title="Editar"
                            aria-label="Editar"
                          >
                            <IcoEdit size={14} />
                          </button>
                          <button
                            className="iconbtn"
                            onClick={() => onPreview(q)}
                            title="Vista previa"
                            aria-label="Vista previa"
                          >
                            <IcoEye size={14} />
                          </button>
                          <button
                            className="iconbtn"
                            onClick={() => onDuplicate(q)}
                            title="Duplicar"
                            aria-label="Duplicar"
                          >
                            <IcoCopy size={14} />
                          </button>
                          <button
                            className="iconbtn"
                            onClick={() => {
                              if (confirm(`¿Eliminar la cotización ${q.folio}?`)) {
                                onDelete(q.id);
                              }
                            }}
                            title="Eliminar"
                            aria-label="Eliminar"
                            style={{ color: "var(--error)" }}
                          >
                            <DeleteIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Subcomponentes ──────────────────────────────────────────

function DeleteIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}
