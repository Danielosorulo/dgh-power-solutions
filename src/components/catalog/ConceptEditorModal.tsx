// ═══════════════════════════════════════════════════════════════
// ConceptEditorModal — Edición/Creación de concepto CDC.
// Rediseñado con tokens minimalistas. API intacta.
// ═══════════════════════════════════════════════════════════════

import { useState } from "react";
import type { CatalogConcept, CurrencyCode } from "../../types/catalog";
import { CATALOG_BLOCKS } from "../../types/catalog";
import { parseNonNegative } from "../../utils/validation";

interface ConceptEditorProps {
  concept: CatalogConcept;
  isNew: boolean;
  onSave: (updated: CatalogConcept) => void;
  onCancel: () => void;
}

export function ConceptEditorModal({
  concept,
  isNew,
  onSave,
  onCancel,
}: ConceptEditorProps) {
  const [form, setForm] = useState<CatalogConcept>({ ...concept });
  const upd = <K extends keyof CatalogConcept>(k: K, v: CatalogConcept[K]) =>
    setForm({ ...form, [k]: v });

  const handleBloqueChange = (bloque: CatalogConcept["bloque"]) => {
    const moneda: CurrencyCode = bloque === "Equipos" ? "USD" : "MXN";
    setForm({ ...form, bloque, moneda });
  };

  return (
    <div className="page">
      <div className="page-narrow" style={{ maxWidth: 800 }}>
        <div className="page-head">
          <div>
            <h1>{isNew ? "Nuevo concepto CDC" : `Editar concepto #${form.id}`}</h1>
            <p className="sub">
              {isNew
                ? "Completa los campos para agregar un concepto al catálogo."
                : "Modifica los datos del concepto y guarda los cambios."}
            </p>
          </div>
          <div className="page-head-actions">
            <button className="btn btn-secondary" onClick={onCancel}>
              ← Volver al catálogo
            </button>
          </div>
        </div>

        {isNew && (
          <div
            className="card"
            style={{
              padding: 12,
              marginBottom: 14,
              background: "var(--accent-soft)",
              borderColor: "var(--accent-soft-2)",
              fontSize: 13,
              color: "var(--accent)",
            }}
          >
            Los campos de tensión e instalación determinan en qué cotizaciones estará disponible este concepto.
          </div>
        )}

        <div className="card card-pad" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Código">
            <input
              className="input"
              value={form.codigo}
              onChange={(e) => upd("codigo", e.target.value)}
              placeholder="Ej: MAT-001, SRV-010"
            />
          </Field>

          <Field label="Descripción">
            <textarea
              className="textarea"
              rows={3}
              value={form.descripcion}
              onChange={(e) => upd("descripcion", e.target.value)}
              placeholder="Descripción detallada del concepto…"
            />
          </Field>

          <div className="field-row" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            <Field label="Bloque">
              <select
                className="select"
                value={form.bloque}
                onChange={(e) => handleBloqueChange(e.target.value as CatalogConcept["bloque"])}
              >
                {CATALOG_BLOCKS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field label="Unidad">
              <input
                className="input"
                value={form.unidad}
                onChange={(e) => upd("unidad", e.target.value)}
                placeholder="pza, m, kg, jgo…"
              />
            </Field>
            <Field label={`Precio unitario (${form.bloque === "Equipos" ? "USD" : "MXN"})`}>
              <input
                type="number"
                step="0.01"
                className="input mono"
                value={form.precioUnitario}
                onChange={(e) => upd("precioUnitario", parseNonNegative(e.target.value))}
              />
            </Field>
          </div>

          <Field label="Rubro interno">
            <input
              className="input"
              value={form.rubroInterno}
              onChange={(e) => upd("rubroInterno", e.target.value)}
              placeholder="Para clasificación interna"
            />
          </Field>

          <Field label="Tensión aplicable">
            <div style={{ display: "flex", gap: 18, paddingTop: 4 }}>
              {(
                [
                  ["aplica13_8kv", "13 kV"],
                  ["aplica23kv", "23 kV"],
                  ["aplica34_5kv", "33 kV"],
                ] as const
              ).map(([k, l]) => (
                <Checkbox
                  key={k}
                  label={l}
                  checked={form[k]}
                  onChange={(checked) => upd(k, checked)}
                />
              ))}
            </div>
          </Field>

          <Field label="Tipo de instalación">
            <div style={{ display: "flex", gap: 18, paddingTop: 4 }}>
              {(
                [
                  ["aplicaAereo", "Aérea"],
                  ["aplicaSubterraneo", "Subterránea"],
                ] as const
              ).map(([k, l]) => (
                <Checkbox
                  key={k}
                  label={l}
                  checked={form[k]}
                  onChange={(checked) => upd(k, checked)}
                />
              ))}
            </div>
          </Field>
        </div>

        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 16,
          }}
        >
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <div style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={() => onSave(form)}>
            {isNew ? "Agregar al catálogo" : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Subcomponentes ──────────────────────────────────────────

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontSize: 13,
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ accentColor: "var(--accent)" }}
      />
      {label}
    </label>
  );
}
