// ═══════════════════════════════════════════════════════════════
// ECMCalculatorCard — Calculadora ECM standalone para Dashboard.
// Rediseñada con tokens minimalistas. API intacta.
// ═══════════════════════════════════════════════════════════════

import { useState } from "react";
import type { TensionUI, TipoInstalacion } from "../../types/catalog";
import { useECMSelection } from "../../hooks/useECMSelection";

export function ECMCalculatorCard() {
  const [kva, setKva] = useState("");
  const [tension, setTension] = useState<TensionUI>("23 kV");
  const [inst, setInst] = useState<TipoInstalacion>("Subterránea");

  const { ecmSelection, ecmError } = useECMSelection({
    kva,
    tension,
    tipoInstalacion: inst,
  });

  return (
    <div className="card">
      <div className="card-head">
        <h3>Calculadora ECM</h3>
        <div className="right">
          <span style={{ fontSize: 11, color: "var(--fg-3)" }}>
            Equipo Compacto de Medición
          </span>
        </div>
      </div>
      <div className="card-pad" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "flex-end",
          }}
        >
          <div className="field" style={{ minWidth: 120 }}>
            <label className="label">kVA</label>
            <input
              type="number"
              className="input"
              value={kva}
              onChange={(e) => setKva(e.target.value)}
              placeholder="Ej: 1000"
            />
          </div>
          <div className="field" style={{ minWidth: 120 }}>
            <label className="label">Tensión</label>
            <select
              className="select"
              value={tension}
              onChange={(e) => setTension(e.target.value as TensionUI)}
            >
              <option>13 kV</option>
              <option>23 kV</option>
              <option>33 kV</option>
            </select>
          </div>
          <div className="field" style={{ minWidth: 140 }}>
            <label className="label">Instalación</label>
            <select
              className="select"
              value={inst}
              onChange={(e) => setInst(e.target.value as TipoInstalacion)}
            >
              <option>Aérea</option>
              <option>Subterránea</option>
            </select>
          </div>
        </div>

        {ecmSelection && (
          <div
            style={{
              padding: 14,
              borderRadius: 8,
              background: "var(--success-soft)",
              border: "1px solid color-mix(in oklab, var(--success) 25%, var(--bg))",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: 10,
                fontSize: 13,
              }}
            >
              <Stat label="Corriente" value={`${ecmSelection.corriente} A`} />
              <Stat label="Modelo" value={ecmSelection.modelo} accent />
              <Stat label="TP" value={ecmSelection.tpRatio} />
              <Stat label="TC" value={ecmSelection.tcRatio} />
              <Stat label="Tensión" value={ecmSelection.tensionReal} />
              <Stat label="Tipo" value={ecmSelection.tipoInstalacion} />
              {ecmSelection.catalogConceptId && (
                <Stat
                  label="Catálogo"
                  value={`ID ${ecmSelection.catalogConceptId}`}
                  success
                />
              )}
            </div>
            {!ecmSelection.catalogConceptId && (
              <div
                style={{
                  marginTop: 10,
                  fontSize: 12,
                  color: "var(--warn)",
                  fontWeight: 500,
                }}
              >
                ⚠ Combinación no disponible en catálogo actual
              </div>
            )}
          </div>
        )}

        {ecmError && (
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: "var(--error-soft)",
              border: "1px solid color-mix(in oklab, var(--error) 25%, var(--bg))",
              color: "var(--error)",
              fontSize: 13,
            }}
          >
            {ecmError}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
  success,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
  success?: boolean;
}) {
  return (
    <div>
      <span style={{ color: "var(--fg-3)", fontSize: 11.5 }}>{label}: </span>
      <strong
        style={{
          color: accent
            ? "var(--accent)"
            : success
            ? "var(--success)"
            : "var(--fg)",
          fontWeight: 500,
        }}
      >
        {value}
      </strong>
    </div>
  );
}
