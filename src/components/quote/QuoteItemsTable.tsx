// ═══════════════════════════════════════════════════════════════
// QuoteItemsTable — Tabla de items CDC agrupados por bloque.
// Rediseñada con tokens minimalistas. API intacta.
// ═══════════════════════════════════════════════════════════════

import type { QuoteItem, QuoteTotals } from "../../types/quote";
import { CATALOG_BLOCKS } from "../../types/catalog";
import { fmtMXN, toMXN } from "../../utils/currencyUtils";
import { parseNonNegative } from "../../utils/validation";

interface QuoteItemsTableProps {
  itemsByBloque: Record<string, QuoteItem[]>;
  totals: QuoteTotals;
  tipoCambio: number;
  onUpdateItem: (itemId: string, key: keyof QuoteItem, value: unknown) => void;
  onRemoveItem: (itemId: string) => void;
}

export function QuoteItemsTable({
  itemsByBloque,
  totals,
  tipoCambio,
  onUpdateItem,
  onRemoveItem,
}: QuoteItemsTableProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {CATALOG_BLOCKS.map((b) => {
        const items = itemsByBloque[b] || [];
        if (items.length === 0) return null;
        return (
          <div key={b} className="card" style={{ overflow: "hidden" }}>
            <div className="card-head">
              <h3>{b}</h3>
              <div className="right">
                <span className="cat-tag">{items.length} partidas</span>
                <span className="mono" style={{ fontSize: 12, color: "var(--fg-2)" }}>
                  {fmtMXN(totals.byBloque[b]).replace(" MXN", "")}
                </span>
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Descripción</th>
                    <th style={{ width: 70 }}>U.M.</th>
                    <th className="num" style={{ width: 110 }}>Cantidad</th>
                    <th className="num" style={{ width: 130 }}>
                      P.U. {b === "Equipos" ? "(USD)" : "(MXN)"}
                    </th>
                    <th className="num" style={{ width: 140 }}>Importe (MXN)</th>
                    <th style={{ width: 50 }} />
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td>
                        <span style={{ fontSize: 13 }}>{it.descripcion}</span>
                        {it.autoGenerado && (
                          <span
                            className="badge accent"
                            style={{ marginLeft: 8, fontSize: 10 }}
                          >
                            ECM auto
                          </span>
                        )}
                      </td>
                      <td style={{ color: "var(--fg-3)" }}>{it.unidad}</td>
                      <td className="num">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          className="input"
                          style={{ width: 90, height: 30, textAlign: "center" }}
                          value={it.cantidad}
                          onChange={(e) =>
                            onUpdateItem(it.id, "cantidad", parseNonNegative(e.target.value))
                          }
                        />
                      </td>
                      <td className="num">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="input mono"
                          style={{ width: 120, height: 30, textAlign: "right" }}
                          value={it.precioUnitario}
                          onChange={(e) =>
                            onUpdateItem(it.id, "precioUnitario", parseNonNegative(e.target.value))
                          }
                          aria-label={`Precio unitario en ${it.moneda}`}
                        />
                        <span
                          className="mono"
                          style={{ marginLeft: 6, fontSize: 11, color: "var(--fg-3)" }}
                        >
                          {it.moneda}
                        </span>
                      </td>
                      <td className="num mono" style={{ fontWeight: 500 }}>
                        {fmtMXN(toMXN(it.cantidad * it.precioUnitario, it.moneda, tipoCambio)).replace(" MXN", "")}
                      </td>
                      <td>
                        <button
                          className="iconbtn"
                          onClick={() => onRemoveItem(it.id)}
                          aria-label="Eliminar item"
                          title="Eliminar"
                          style={{ color: "var(--error)" }}
                        >
                          <DeleteIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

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
