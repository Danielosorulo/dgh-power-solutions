// ═══════════════════════════════════════════════════════════════
// QuoteEditor — Editor principal (catálogo único).
// ═══════════════════════════════════════════════════════════════

import { useState } from "react";
import type { CatalogConcept } from "../../types/catalog";
import type { Quote } from "../../types/quote";
import { CATALOG_BLOCKS } from "../../types/catalog";
import { fmtUSD, fmtMXN } from "../../utils/currencyUtils";
import { useQuoteEditor } from "../../hooks/useQuoteEditor";
import { IcoSearch, IcoEye } from "../shared/Icons";
import { QuoteItemsTable } from "./QuoteItemsTable";
import { QuoteSummaryPanel } from "./QuoteSummaryPanel";

interface QuoteEditorProps {
  quote: Quote;
  setQuote: (q: Quote) => void;
  catalog: CatalogConcept[];
  onSave: (q: Quote) => void;
  onPreview: () => void;
}

export function QuoteEditor({
  quote,
  setQuote,
  catalog,
  onSave,
  onPreview,
}: QuoteEditorProps) {
  const [tab, setTab] = useState<"add" | "review">("add");

  const {
    search,
    setSearch,
    filterBloque,
    setFilterBloque,
    compatibleCatalog,
    filteredCatalog,
    totals,
    itemsByBloque,
    isInQuote,
    toggleItem,
    updateItem,
    removeItem,
    updateQuoteField,
  } = useQuoteEditor({ quote, setQuote, catalog });

  const itemCount = quote.items.length;

  return (
    <div className="page">
      <div className="page-narrow" style={{ maxWidth: "100%" }}>
        {/* Sub-header con info del proyecto y acciones */}
        <div className="page-head">
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 600 }}>
              {quote.cliente || "Sin cliente"}
              <span style={{ color: "var(--fg-3)", fontWeight: 400 }}> · {quote.proyecto || "—"}</span>
            </h1>
            <p className="sub">
              {quote.tension} · {quote.tipoInstalacion} · T.C. {quote.tipoCambio} ·{" "}
              {compatibleCatalog.length} conceptos compatibles
              {quote.ecm && (
                <>
                  {" · ECM "}
                  {quote.ecm.modelo}
                </>
              )}
            </p>
          </div>
          <div className="page-head-actions">
            <button className="btn btn-secondary" onClick={onPreview}>
              <IcoEye size={14} /> Vista previa
            </button>
            <button className="btn btn-primary" onClick={() => onSave(quote)}>
              Guardar
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${tab === "add" ? "active" : ""}`}
            onClick={() => setTab("add")}
          >
            Agregar conceptos
            <span className="count">{filteredCatalog.length}</span>
          </button>
          <button
            className={`tab ${tab === "review" ? "active" : ""}`}
            onClick={() => setTab("review")}
          >
            Revisar cotización
            <span className="count">{itemCount}</span>
          </button>
        </div>

        {/* Tab: Agregar */}
        {tab === "add" && (
          <div
            className="add-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 360px",
              gap: 16,
              alignItems: "start",
            }}
          >
            <div>
              {/* Barra de búsqueda */}
              <div
                className="card"
                style={{
                  padding: 12,
                  marginBottom: 12,
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <div className="search-input">
                  <IcoSearch size={14} />
                  <input
                    placeholder="Buscar concepto…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  className="select-input"
                  value={filterBloque}
                  onChange={(e) => setFilterBloque(e.target.value)}
                  aria-label="Filtrar por bloque"
                >
                  <option>Todos</option>
                  {CATALOG_BLOCKS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Lista de conceptos */}
              <div
                className="card"
                style={{ overflow: "hidden", maxHeight: 600, display: "flex", flexDirection: "column" }}
              >
                <div style={{ overflow: "auto" }}>
                  {filteredCatalog.length === 0 && (
                    <EmptyList text="No hay conceptos disponibles con los filtros actuales." />
                  )}

                  {filteredCatalog.map((c) => {
                    const added = isInQuote(c.id);
                    const isEq = c.bloque === "Equipos";
                    return (
                      <div key={c.id} className={`cat-row ${added ? "added" : ""}`}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>
                            {c.descripcion}
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: "var(--fg-3)",
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <span className="cat-tag">{c.bloque}</span>
                            <span>{c.unidad}</span>
                            <span className="mono">
                              {isEq ? fmtUSD(c.precioUnitario).replace("US$", "$") : fmtMXN(c.precioUnitario).replace(" MXN", "")}
                            </span>
                          </div>
                        </div>
                        <button
                          className={added ? "btn btn-danger btn-sm" : "btn btn-primary btn-sm"}
                          onClick={() => toggleItem(c)}
                        >
                          {added ? "Quitar" : "+ Agregar"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Panel económico lateral */}
            <div style={{ position: "sticky", top: 16, display: "flex", flexDirection: "column", gap: 12 }}>
              <QuoteSummaryPanel
                quote={quote}
                totals={totals}
                onUpdateField={updateQuoteField}
                setQuote={setQuote}
              />
            </div>
          </div>
        )}

        {/* Tab: Revisar */}
        {tab === "review" && (
          <div>
            {itemCount > 0 && (
              <QuoteItemsTable
                itemsByBloque={itemsByBloque}
                totals={totals}
                tipoCambio={quote.tipoCambio}
                onUpdateItem={updateItem}
                onRemoveItem={removeItem}
              />
            )}

            {itemCount === 0 && (
              <div className="card card-pad" style={{ textAlign: "center", color: "var(--fg-3)", padding: 48 }}>
                Aún no agregaste conceptos. Cambia a la pestaña "Agregar conceptos".
              </div>
            )}

            {/* Resumen económico al final */}
            {itemCount > 0 && (
              <div
                className="card card-pad"
                style={{
                  maxWidth: 460,
                  marginLeft: "auto",
                  marginTop: 16,
                }}
              >
                <div style={{ fontSize: 11, color: "var(--fg-3)", marginBottom: 6 }}>
                  Tipo de cambio: {quote.tipoCambio} MXN/USD
                </div>
                {CATALOG_BLOCKS.map((b) => (
                  <SummaryRow
                    key={b}
                    label={b}
                    hint={b === "Equipos" ? "USD × T.C." : undefined}
                    value={fmtMXN(totals.byBloque[b])}
                  />
                ))}
                <Divider />
                <SummaryRow label="Subtotal General" value={fmtMXN(totals.subtotal)} bold />
                {quote.indirectosPct > 0 && (
                  <SummaryRow
                    label={`Indirectos (${quote.indirectosPct}%)`}
                    value={fmtMXN(totals.indirectos)}
                    muted
                  />
                )}
                {quote.ivaPct > 0 && (
                  <SummaryRow
                    label={`IVA (${quote.ivaPct}%)`}
                    value={fmtMXN(totals.iva)}
                    muted
                  />
                )}
                <Divider strong />
                <SummaryRow label="TOTAL FINAL" value={fmtMXN(totals.total)} total />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Subcomponentes
// ═══════════════════════════════════════════════════════════════

function EmptyList({ text }: { text: string }) {
  return (
    <div
      style={{
        padding: 36,
        textAlign: "center",
        color: "var(--fg-3)",
        fontSize: 13,
      }}
    >
      {text}
    </div>
  );
}

function SummaryRow({
  label,
  hint,
  value,
  bold,
  muted,
  total,
}: {
  label: string;
  hint?: string;
  value: string;
  bold?: boolean;
  muted?: boolean;
  total?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "5px 0",
        fontSize: total ? 18 : muted ? 12.5 : 13.5,
        fontWeight: total ? 600 : bold ? 500 : 400,
        color: muted ? "var(--fg-3)" : "var(--fg)",
      }}
    >
      <span>
        {label}
        {hint && (
          <span
            style={{
              fontSize: 10,
              color: "var(--fg-4)",
              marginLeft: 6,
            }}
          >
            ({hint})
          </span>
        )}
      </span>
      <span className="mono" style={{ fontVariantNumeric: "tabular-nums" }}>
        {value}
      </span>
    </div>
  );
}

function Divider({ strong }: { strong?: boolean }) {
  return (
    <div
      style={{
        borderTop: strong ? "2px solid var(--fg)" : "1px solid var(--border)",
        margin: strong ? "8px 0" : "6px 0",
      }}
    />
  );
}
