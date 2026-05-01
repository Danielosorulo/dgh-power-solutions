// ═══════════════════════════════════════════════════════════════
// QuotePreview — Vista previa de impresión / exportación.
// (catálogo único)
// Factor de utilidad: usado internamente, oculto en salida final.
// ═══════════════════════════════════════════════════════════════

import { useMemo, useState } from "react";
import type { Quote } from "../../types/quote";
import { CATALOG_BLOCKS, BLOCK_COLORS } from "../../types/catalog";
import { fmtUSD, fmtMXN, toMXN } from "../../utils/currencyUtils";
import {
  calculateTotals,
  groupItemsByBloque,
  exportQuoteJSON,
  exportQuoteCSV,
} from "../../utils/quoteUtils";
import { EMPRESA } from "../../data/companyData";
import { thStyle, tdStyle } from "../shared/styles";
import { IcoEye } from "../shared/Icons";

interface QuotePreviewProps {
  quote: Quote;
  onBack: () => void;
}

export function QuotePreview({ quote, onBack }: QuotePreviewProps) {
  const totals = useMemo(() => calculateTotals(quote), [quote]);
  const itemsByBloque = useMemo(
    () => groupItemsByBloque(quote.items),
    [quote.items]
  );

  const handleExportJSON = () => {
    const json = exportQuoteJSON(quote);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${quote.folio}.json`;
    a.click();
  };

  const handleExportCSV = () => {
    const csv = exportQuoteCSV(quote);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${quote.folio}.csv`;
    a.click();
  };

  const [pdfLoading, setPdfLoading] = useState(false);

  const handlePDF = async () => {
    if (pdfLoading) return;
    try {
      setPdfLoading(true);
      // Lazy-load: jspdf + jspdf-autotable se cargan solo cuando el usuario
      // realmente exporta a PDF, no en el bundle inicial.
      const { generateQuotePDF } = await import("../../utils/pdfGenerator");
      await generateQuotePDF(quote);
    } catch (err) {
      console.error("Error generando PDF:", err);
      alert("No se pudo generar el PDF. Revisa la consola para más detalles.");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-narrow" style={{ maxWidth: 980 }}>
        <div className="page-head">
          <div>
            <h1>
              <IcoEye size={18} style={{ verticalAlign: "-3px", marginRight: 8 }} />
              Vista previa
            </h1>
            <p className="sub">
              Así se imprimirá la cotización <span className="mono">{quote.folio}</span>. Descarga PDF
              para enviar al cliente.
            </p>
          </div>
          <div className="page-head-actions">
            <button className="btn btn-secondary" onClick={onBack}>
              ← Volver a editar
            </button>
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              CSV
            </button>
            <button className="btn btn-secondary" onClick={handleExportJSON}>
              JSON
            </button>
            <button
              className="btn btn-primary"
              onClick={handlePDF}
              disabled={pdfLoading}
              style={{
                background: "var(--accent)",
                cursor: pdfLoading ? "wait" : "pointer",
              }}
            >
              {pdfLoading ? "Generando PDF…" : "Descargar PDF"}
            </button>
          </div>
        </div>

        <div
          id="print-area"
          className="card"
          style={{
            padding: 32,
            background: "#ffffff",
            color: "#0a0a0a",
          }}
        >
          <CDCPreviewContent
            quote={quote}
            totals={totals}
            itemsByBloque={itemsByBloque}
          />
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Preview Content
// ═══════════════════════════════════════════════════════════════
function CDCPreviewContent({
  quote,
  totals,
  itemsByBloque,
}: {
  quote: Quote;
  totals: ReturnType<typeof calculateTotals>;
  itemsByBloque: ReturnType<typeof groupItemsByBloque>;
}) {
  // Factor is applied transparently in calculateTotals — not shown in output
  const factorMult = 1 + (quote.factorUtilidad ?? 0) / 100;
  const grandTotal = totals.total;

  return (
    <>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 24, borderBottom: "3px solid #1e293b", paddingBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", margin: 0 }}>
          COTIZACIÓN {quote.folio}
        </h1>
        <div style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>
          Cotización
        </div>
      </div>

      {/* Info */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24, fontSize: 14 }}>
        <div><strong>Cliente:</strong> {quote.cliente || "Por definir"}</div>
        <div><strong>Proyecto:</strong> {quote.proyecto}</div>
        {quote.atencion && <div><strong>Atención:</strong> {quote.atencion}</div>}
        {quote.lugar && <div><strong>Ubicación:</strong> {quote.lugar}</div>}
        <div><strong>Tensión:</strong> {quote.tension}</div>
        <div><strong>Instalación:</strong> {quote.tipoInstalacion}</div>
        <div><strong>Fecha:</strong> {quote.fecha}</div>
        <div><strong>Tipo de Cambio:</strong> {quote.tipoCambio} MXN/USD</div>
        {quote.ecm && (
          <div>
            <strong>ECM:</strong> {quote.ecm.modelo} | TC {quote.ecm.tcRatio} | TP {quote.ecm.tpRatio} | {quote.ecm.corriente} A
          </div>
        )}
        <div style={{ gridColumn: "1/-1" }}><strong>Alcance:</strong> {quote.alcance}</div>
      </div>

      {/* Tables by block — item P.U. shown with factor applied */}
      {CATALOG_BLOCKS.map((b) => {
        const items = itemsByBloque[b] || [];
        if (items.length === 0) return null;
        const isEquipos = b === "Equipos";
        return (
          <div key={b} style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: BLOCK_COLORS[b], borderBottom: `2px solid ${BLOCK_COLORS[b]}`, paddingBottom: 4, marginBottom: 8 }}>
              {b.toUpperCase()} {isEquipos && <span style={{ fontSize: 11, fontWeight: 400, color: "#64748b" }}>(P.U. en USD, importes en MXN)</span>}
            </h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ ...thStyle, width: 30 }}>#</th>
                  <th style={{ ...thStyle, textAlign: "left" }}>Concepto</th>
                  <th style={thStyle}>Unidad</th>
                  <th style={{ ...thStyle, textAlign: "center" }}>Cant.</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>P.U. {isEquipos ? "(USD)" : "(MXN)"}</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Importe (MXN)</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => {
                  const displayPU = it.precioUnitario * factorMult;
                  const importeMXN = toMXN(it.cantidad * it.precioUnitario, b, quote.tipoCambio) * factorMult;
                  return (
                    <tr key={it.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={tdStyle}>{idx + 1}</td>
                      <td style={tdStyle}>{it.descripcion}{it.autoGenerado && <span style={{ marginLeft: 6, fontSize: 10, color: "#1e40af", fontWeight: 600 }}>[ECM]</span>}</td>
                      <td style={{ ...tdStyle, textAlign: "center" }}>{it.unidad}</td>
                      <td style={{ ...tdStyle, textAlign: "center" }}>{it.cantidad}</td>
                      <td style={{ ...tdStyle, textAlign: "right", fontFamily: "monospace" }}>
                        {isEquipos ? fmtUSD(displayPU) : fmtMXN(displayPU)}
                      </td>
                      <td style={{ ...tdStyle, textAlign: "right", fontFamily: "monospace", fontWeight: 600 }}>
                        {fmtMXN(importeMXN)}
                      </td>
                    </tr>
                  );
                })}
                <tr style={{ background: "#f8fafc" }}>
                  <td colSpan={5} style={{ ...tdStyle, textAlign: "right", fontWeight: 700 }}>Subtotal {b} (MXN):</td>
                  <td style={{ ...tdStyle, textAlign: "right", fontFamily: "monospace", fontWeight: 700 }}>{fmtMXN(totals.byBloque[b])}</td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}

      {/* Economic summary */}
      <CDCEconomicSummary quote={quote} totals={totals} />
      <TermsAndConditions quote={quote} totalAmount={grandTotal} />
      {quote.observaciones && (
        <div style={{ marginTop: 20, padding: 16, background: "#fffbeb", borderRadius: 8, border: "1px solid #fde68a", fontSize: 13 }}>
          <strong>Observaciones:</strong> {quote.observaciones}
        </div>
      )}
      <PreviewFooter quote={quote} />
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// Shared sub-components
// ═══════════════════════════════════════════════════════════════
function CDCEconomicSummary({
  quote,
  totals,
}: {
  quote: Quote;
  totals: ReturnType<typeof calculateTotals>;
}) {
  return (
    <div style={{ marginTop: 20, marginLeft: "auto", maxWidth: 460, border: "2px solid #1e293b", borderRadius: 12, overflow: "hidden" }}>
      <div style={{ background: "#1e293b", color: "#fff", padding: "8px 16px", fontWeight: 700, fontSize: 14 }}>
        RESUMEN ECONÓMICO (MXN) <span style={{ fontWeight: 400, fontSize: 11, opacity: 0.7 }}>T.C. {quote.tipoCambio}</span>
      </div>
      <div style={{ padding: "12px 16px" }}>
        {CATALOG_BLOCKS.map((b) => (
          <div key={b} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 13 }}>
            <span>{b}</span>
            <span style={{ fontFamily: "monospace" }}>{fmtMXN(totals.byBloque[b])}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid #e2e8f0", margin: "6px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 14, fontWeight: 600 }}>
          <span>Subtotal General</span>
          <span style={{ fontFamily: "monospace" }}>{fmtMXN(totals.subtotal)}</span>
        </div>
        {quote.indirectosPct > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 13 }}>
            <span>Indirectos / Utilidad ({quote.indirectosPct}%)</span>
            <span style={{ fontFamily: "monospace" }}>{fmtMXN(totals.indirectos)}</span>
          </div>
        )}
        {quote.ivaPct > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 13 }}>
            <span>IVA ({quote.ivaPct}%)</span>
            <span style={{ fontFamily: "monospace" }}>{fmtMXN(totals.iva)}</span>
          </div>
        )}
        <div style={{ borderTop: "2px solid #1e293b", margin: "8px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 18, fontWeight: 800, color: "#1e293b" }}>
          <span>TOTAL FINAL</span>
          <span style={{ fontFamily: "monospace" }}>{fmtMXN(totals.total)}</span>
        </div>
      </div>
    </div>
  );
}

function TermsAndConditions({ quote, totalAmount }: { quote: Quote; totalAmount: number }) {
  const anticipoPct = quote.anticipoPct ?? 50;
  const finiquitoPct = quote.finiquitoPct ?? 50;

  return (
    <div style={{ marginTop: 24, borderTop: "2px solid #2563eb", paddingTop: 16 }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>
        TÉRMINOS Y CONDICIONES
      </h3>
      <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.6 }}>
        <p style={{ marginBottom: 8 }}>
          <strong>1. Condiciones de Pago:</strong>{" "}
          {anticipoPct}% de anticipo ({fmtMXN(totalAmount * anticipoPct / 100)}) al inicio
          de los trabajos y {finiquitoPct}% de finiquito (
          {fmtMXN(totalAmount * finiquitoPct / 100)}) contra entrega de los trabajos terminados.
        </p>
        <p style={{ marginBottom: 8 }}>
          <strong>2. Tiempo de Ejecución:</strong>{" "}
          El plazo estimado para la ejecución del proyecto es de {quote.diasHabiles ?? 15} días hábiles a
          partir de la recepción del anticipo y la autorización formal para inicio de obra.
        </p>
        <p style={{ marginBottom: 8 }}>
          <strong>3. Vigencia de la Cotización:</strong>{" "}
          La presente cotización tiene una vigencia de {quote.vigenciaDias ?? 30} días naturales a partir
          de la fecha de emisión ({quote.fecha}). Transcurrido este plazo, los precios están sujetos
          a revisión.
        </p>
      </div>
    </div>
  );
}

function PreviewFooter({ quote }: { quote: Quote }) {
  return (
    <div style={{ marginTop: 24, fontSize: 11, color: "#94a3b8", textAlign: "center", borderTop: "1px solid #e2e8f0", paddingTop: 12 }}>
      Cotización {quote.folio} | {EMPRESA.nombre} | Vigencia: {quote.vigenciaDias ?? 30} días | {quote.fecha}
    </div>
  );
}
