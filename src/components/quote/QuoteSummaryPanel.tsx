// ═══════════════════════════════════════════════════════════════
// QuoteSummaryPanel — Panel económico lateral (CDC) rediseñado.
// Mantiene API: quote, totals, onUpdateField, setQuote.
// ═══════════════════════════════════════════════════════════════

import type { Quote, QuoteTotals } from "../../types/quote";
import { CATALOG_BLOCKS } from "../../types/catalog";
import { fmtMXN } from "../../utils/currencyUtils";
import {
  parsePercent,
  parseNonNegative,
  parsePositiveInt,
  parseFloatSafe,
} from "../../utils/validation";

interface QuoteSummaryPanelProps {
  quote: Quote;
  totals: QuoteTotals;
  onUpdateField: <K extends keyof Quote>(key: K, value: Quote[K]) => void;
  setQuote: (q: Quote) => void;
}

export function QuoteSummaryPanel({
  quote,
  totals,
  onUpdateField,
  setQuote,
}: QuoteSummaryPanelProps) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>Resumen económico</h3>
        <div className="right">
          <span className="mono" style={{ fontSize: 11, color: "var(--fg-3)" }}>
            MXN
          </span>
        </div>
      </div>

      <div className="card-pad" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Factor de utilidad */}
        <InlineField
          label="Utilidad %"
          accent
          input={
            <input
              type="number"
              min={0}
              max={200}
              className="input"
              style={{ width: 70, height: 28 }}
              value={quote.factorUtilidad ?? 30}
              onChange={(e) =>
                onUpdateField(
                  "factorUtilidad",
                  parseFloatSafe(e.target.value, { min: 0, max: 200 })
                )
              }
            />
          }
          suffix={
            <span style={{ fontSize: 11, color: "var(--accent)" }}>
              ×{(1 + (quote.factorUtilidad ?? 0) / 100).toFixed(2)}
            </span>
          }
        />

        {/* Tipo de cambio */}
        <InlineField
          label="T.C. USD→MXN"
          accent
          input={
            <input
              type="number"
              step="0.01"
              className="input"
              style={{ width: 90, height: 28 }}
              value={quote.tipoCambio}
              onChange={(e) => onUpdateField("tipoCambio", parseNonNegative(e.target.value))}
            />
          }
        />

        {/* Subtotales por bloque */}
        <div style={{ marginTop: 4 }}>
          {CATALOG_BLOCKS.map((b) => (
            <SummaryLine
              key={b}
              label={b}
              hint={b === "Equipos" ? "USD × T.C." : undefined}
              value={fmtMXN(totals.byBloque[b]).replace(" MXN", "")}
            />
          ))}
        </div>

        <Divider />

        <SummaryLine label="Subtotal" value={fmtMXN(totals.subtotal).replace(" MXN", "")} bold />

        {/* Indirectos */}
        <InlineField
          label="Indirectos %"
          input={
            <input
              type="number"
              className="input"
              style={{ width: 70, height: 28 }}
              value={quote.indirectosPct}
              onChange={(e) => onUpdateField("indirectosPct", parsePercent(e.target.value))}
            />
          }
          suffix={
            <span className="mono" style={{ fontSize: 12 }}>
              {fmtMXN(totals.indirectos).replace(" MXN", "")}
            </span>
          }
        />

        {/* IVA */}
        <InlineField
          label="IVA %"
          input={
            <input
              type="number"
              className="input"
              style={{ width: 70, height: 28 }}
              value={quote.ivaPct}
              onChange={(e) => onUpdateField("ivaPct", parsePercent(e.target.value))}
            />
          }
          suffix={
            <span className="mono" style={{ fontSize: 12 }}>
              {fmtMXN(totals.iva).replace(" MXN", "")}
            </span>
          }
        />

        <Divider strong />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            padding: "4px 0",
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 500 }}>TOTAL</span>
          <span
            className="mono"
            style={{
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {fmtMXN(totals.total).replace(" MXN", "")}
          </span>
        </div>
      </div>

      {/* Términos y Condiciones */}
      <div
        style={{
          padding: "12px 18px 16px",
          borderTop: "1px solid var(--border-2)",
        }}
      >
        <h4
          style={{
            fontSize: 11,
            fontWeight: 500,
            color: "var(--fg-3)",
            margin: "0 0 8px",
            textTransform: "uppercase",
            letterSpacing: ".05em",
          }}
        >
          Términos y Condiciones
        </h4>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
            fontSize: 12,
          }}
        >
          <Field label="Anticipo %">
            <input
              type="number"
              min={0}
              max={100}
              className="input"
              style={{ height: 30 }}
              value={quote.anticipoPct}
              onChange={(e) => {
                if (e.target.value === "") return;
                const val = parsePercent(e.target.value);
                setQuote({
                  ...quote,
                  anticipoPct: val,
                  finiquitoPct: Math.round((100 - val) * 100) / 100,
                });
              }}
            />
          </Field>
          <Field label="Finiquito %">
            <input
              type="number"
              min={0}
              max={100}
              className="input"
              style={{ height: 30 }}
              value={quote.finiquitoPct}
              onChange={(e) => {
                if (e.target.value === "") return;
                const val = parsePercent(e.target.value);
                setQuote({
                  ...quote,
                  finiquitoPct: val,
                  anticipoPct: Math.round((100 - val) * 100) / 100,
                });
              }}
            />
          </Field>
          <Field label="Días hábiles">
            <select
              className="select"
              style={{ height: 30 }}
              value={quote.diasHabiles}
              onChange={(e) => onUpdateField("diasHabiles", parsePositiveInt(e.target.value))}
            >
              {[5, 10, 15, 20, 25, 30, 45, 60, 90].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Vigencia (días)">
            <select
              className="select"
              style={{ height: 30 }}
              value={quote.vigenciaDias}
              onChange={(e) => onUpdateField("vigenciaDias", parsePositiveInt(e.target.value))}
            >
              {[15, 30, 45, 60, 90].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>
    </div>
  );
}

// ─── Subcomponentes ──────────────────────────────────────────

function InlineField({
  label,
  input,
  suffix,
  accent,
}: {
  label: string;
  input: React.ReactNode;
  suffix?: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: accent ? "6px 10px" : 0,
        background: accent ? "var(--accent-soft)" : "transparent",
        borderRadius: 7,
      }}
    >
      <label
        style={{
          fontSize: 12,
          color: accent ? "var(--accent)" : "var(--fg-2)",
          fontWeight: accent ? 500 : 400,
          flex: 1,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </label>
      {input}
      {suffix && <div style={{ minWidth: 60, textAlign: "right" }}>{suffix}</div>}
    </div>
  );
}

function SummaryLine({
  label,
  hint,
  value,
  bold,
}: {
  label: string;
  hint?: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "4px 0",
        fontSize: 13,
        fontWeight: bold ? 500 : 400,
      }}
    >
      <span>
        {label}
        {hint && (
          <span style={{ fontSize: 10, color: "var(--fg-4)", marginLeft: 4 }}>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <span style={{ fontSize: 11, color: "var(--fg-3)" }}>{label}</span>
      {children}
    </div>
  );
}

function Divider({ strong }: { strong?: boolean }) {
  return (
    <div
      style={{
        borderTop: strong ? "2px solid var(--fg)" : "1px solid var(--border)",
        margin: "4px 0",
      }}
    />
  );
}
