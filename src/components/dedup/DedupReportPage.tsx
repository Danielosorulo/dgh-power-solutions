// ═══════════════════════════════════════════════════════════════
// DedupReportPage — Reporte de depuración rediseñado.
// 3 tabs (Exactos / Semánticos / Sospechosos), API intacta.
// ═══════════════════════════════════════════════════════════════

import { useState } from "react";
import { DEDUP_REPORT } from "../../data/dedupReport";

type Tab = "exactos" | "semanticos" | "sospechosos";

export function DedupReportPage() {
  const [tab, setTab] = useState<Tab>("exactos");

  return (
    <div className="page">
      <div className="page-narrow">
        <div className="page-head">
          <div>
            <h1>Reporte de duplicados</h1>
            <p className="sub">
              Catálogo depurado: {DEDUP_REPORT.total_originales} originales →{" "}
              {DEDUP_REPORT.total_depurados} conservados ·{" "}
              {DEDUP_REPORT.eliminados_total} eliminados
            </p>
          </div>
        </div>

        <div className="tabs">
          <TabButton active={tab === "exactos"} onClick={() => setTab("exactos")}>
            Exactos
            <span className="count">{DEDUP_REPORT.exactos.length}</span>
          </TabButton>
          <TabButton active={tab === "semanticos"} onClick={() => setTab("semanticos")}>
            Semánticos
            <span className="count">{DEDUP_REPORT.semanticos.length}</span>
          </TabButton>
          <TabButton
            active={tab === "sospechosos"}
            onClick={() => setTab("sospechosos")}
          >
            Sospechosos
            <span className="count">{DEDUP_REPORT.sospechosos.length}</span>
          </TabButton>
        </div>

        {tab === "exactos" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {DEDUP_REPORT.exactos.map((item, idx) => (
              <DupCard key={idx} accent="error">
                <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 8 }}>
                  {item.desc}
                </div>
                <DupRow
                  conservado={`#${item.conservado.id} ($${item.conservado.p})`}
                  eliminados={item.eliminado.map((e) => `#${e.id} ($${e.p})`).join(", ")}
                />
                <Reason>{item.razon}</Reason>
              </DupCard>
            ))}
          </div>
        )}

        {tab === "semanticos" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {DEDUP_REPORT.semanticos.map((item, idx) => (
              <DupCard key={idx} accent="warn">
                <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 8 }}>
                  {item.desc}
                </div>
                <DupRow
                  conservado={`#${item.conservado.id} ($${item.conservado.p})`}
                  eliminados={item.eliminado.map((e) => `#${e.id} ($${e.p})`).join(", ")}
                />
                <Reason highlight>{item.razon}</Reason>
              </DupCard>
            ))}
          </div>
        )}

        {tab === "sospechosos" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {DEDUP_REPORT.sospechosos.map((item, idx) => (
              <DupCard key={idx} accent="accent">
                <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 8 }}>
                  {item.desc}
                </div>
                <div style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 4 }}>
                  {item.items.map((it, j) => (
                    <div key={j}>
                      <strong>#{it.id}</strong>: {it.detalle} —{" "}
                      <span className="mono">${it.p}</span>
                    </div>
                  ))}
                </div>
                <Reason highlight>{item.razon}</Reason>
              </DupCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Subcomponentes ──────────────────────────────────────────

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button className={`tab ${active ? "active" : ""}`} onClick={onClick}>
      {children}
    </button>
  );
}

function DupCard({
  accent,
  children,
}: {
  accent: "error" | "warn" | "accent";
  children: React.ReactNode;
}) {
  const colorVar =
    accent === "error" ? "var(--error)" : accent === "warn" ? "var(--warn)" : "var(--accent)";
  return (
    <div
      className="card"
      style={{
        padding: 14,
        borderLeft: `3px solid ${colorVar}`,
      }}
    >
      {children}
    </div>
  );
}

function DupRow({
  conservado,
  eliminados,
}: {
  conservado: string;
  eliminados: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 16,
        flexWrap: "wrap",
        fontSize: 13,
      }}
    >
      <span style={{ color: "var(--success)" }}>
        Conservado: <strong className="mono">{conservado}</strong>
      </span>
      <span style={{ color: "var(--error)" }}>
        Eliminado: <span className="mono">{eliminados}</span>
      </span>
    </div>
  );
}

function Reason({
  highlight,
  children,
}: {
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        fontSize: 12,
        color: "var(--fg-3)",
        marginTop: 8,
        ...(highlight
          ? {
              background: "var(--bg-2)",
              padding: "6px 10px",
              borderRadius: 6,
            }
          : {}),
      }}
    >
      {children}
    </div>
  );
}
