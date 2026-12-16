// ═══════════════════════════════════════════════════════════════
// NewQuoteForm — Formulario de creación (catálogo único).
//
// Estructura:
//   1. Datos del cliente y proyecto.
//   2. Datos técnicos.
//   3. Términos y Condiciones.
//   4. Acciones (Crear / Cancelar).
// ═══════════════════════════════════════════════════════════════

import { useState } from "react";
import type { TensionUI, TipoInstalacion } from "../../types/catalog";
import type { QuoteFormData } from "../../types/quote";
import { useECMSelection } from "../../hooks/useECMSelection";
import { getLastTipoCambio, fetchFixBanxico } from "../../utils/currencyUtils";
import {
  parsePercent,
  parseNonNegative,
  parsePositiveInt,
  parseFloatSafe,
} from "../../utils/validation";

interface NewQuoteFormProps {
  onCreateQuote: (data: QuoteFormData) => void;
  onCancel: () => void;
}

export function NewQuoteForm({ onCreateQuote, onCancel }: NewQuoteFormProps) {
  const [form, setForm] = useState({
    cliente: "",
    proyecto: "",
    tension: "23 kV" as TensionUI,
    tipoInstalacion: "Subterránea" as TipoInstalacion,
    kva: "",
    tipoCambio: getLastTipoCambio(),
    alcance: "Normalización completa de centro de carga",
    anticipoPct: 50,
    finiquitoPct: 50,
    diasHabiles: 15,
    vigenciaDias: 30,
    atencion: "",
    lugar: "",
    factorUtilidad: 30,
  });

  const upd = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  // Tipo de cambio FIX de Banxico (vía /api/tipo-cambio)
  const [tcStatus, setTcStatus] = useState<{ loading: boolean; note: string; error: boolean }>({
    loading: false,
    note: "",
    error: false,
  });
  const traerFix = async () => {
    setTcStatus({ loading: true, note: "", error: false });
    try {
      const fix = await fetchFixBanxico();
      upd("tipoCambio", fix.tipoCambio);
      setTcStatus({
        loading: false,
        note: `FIX de Banxico${fix.fecha ? ` del ${fix.fecha}` : ""}: ${fix.tipoCambio}`,
        error: false,
      });
    } catch (e) {
      setTcStatus({ loading: false, note: (e as Error).message, error: true });
    }
  };

  const { ecmSelection, ecmError } = useECMSelection({
    kva: form.kva,
    tension: form.tension,
    tipoInstalacion: form.tipoInstalacion,
  });

  const handleCreate = () => {
    onCreateQuote({
      ...form,
      ecm: ecmSelection || null,
      atencion: form.atencion,
      lugar: form.lugar || undefined,
      factorUtilidad: form.factorUtilidad,
    });
  };

  return (
    <div className="page">
      <div className="page-narrow" style={{ maxWidth: 880 }}>
        <div className="page-head">
          <div>
            <h1>Nueva cotización</h1>
            <p className="sub">
              Captura los datos del proyecto. Puedes editarla después.
            </p>
          </div>
        </div>

        {/* ── 1. Cliente y proyecto ──────────────────────── */}
        <Section number={1} title="Datos del cliente y proyecto">
          <div className="field-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <Field label="Cliente" required>
              <input
                className="input"
                value={form.cliente}
                onChange={(e) => upd("cliente", e.target.value)}
                placeholder="Razón social"
              />
            </Field>
            <Field label="Atención a">
              <input
                className="input"
                value={form.atencion}
                onChange={(e) => upd("atencion", e.target.value)}
                placeholder="Nombre y cargo del contacto"
              />
            </Field>
          </div>
          <Field label="Proyecto" required>
            <input
              className="input"
              value={form.proyecto}
              onChange={(e) => upd("proyecto", e.target.value)}
              placeholder="Descripción breve del proyecto"
            />
          </Field>
          <Field label="Ubicación" hint="Acepta direcciones largas — el preview envuelve, no recorta.">
            <textarea
              className="textarea"
              value={form.lugar}
              onChange={(e) => upd("lugar", e.target.value)}
              placeholder="Dirección completa donde se ejecutará la obra"
              rows={2}
            />
          </Field>
        </Section>

        {/* ── 2. Datos técnicos ───────────────── */}
        <Section number={2} title="Datos técnicos">
          <div
            className="field-row"
            style={{ gridTemplateColumns: "1fr 1fr 1fr" }}
          >
            <Field label="Tensión">
              <select
                className="select"
                value={form.tension}
                onChange={(e) => upd("tension", e.target.value as TensionUI)}
              >
                <option>13 kV</option>
                <option>23 kV</option>
                <option>33 kV</option>
              </select>
            </Field>
            <Field label="Capacidad (kVA)">
              <input
                type="number"
                className="input"
                value={form.kva}
                onChange={(e) => upd("kva", e.target.value)}
                placeholder="Ej: 1500"
              />
            </Field>
            <Field label="Tipo de instalación">
              <select
                className="select"
                value={form.tipoInstalacion}
                onChange={(e) => upd("tipoInstalacion", e.target.value as TipoInstalacion)}
              >
                <option>Subterránea</option>
                <option>Aérea</option>
              </select>
            </Field>
          </div>
          <div
            className="field-row"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <Field
              label="Tipo de cambio"
              hint={
                (!tcStatus.error && tcStatus.note) ||
                "MXN por dólar para los conceptos en USD. Se recuerda el último que usaste."
              }
            >
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type="number"
                  step="0.0001"
                  className="input"
                  style={{ flex: 1, minWidth: 0 }}
                  value={form.tipoCambio}
                  onChange={(e) => upd("tipoCambio", parseNonNegative(e.target.value))}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={traerFix}
                  disabled={tcStatus.loading}
                  title="Traer el tipo de cambio FIX publicado hoy por Banxico"
                >
                  {tcStatus.loading ? "Consultando…" : "FIX Banxico"}
                </button>
              </div>
              {tcStatus.error && (
                <div role="alert" style={{ fontSize: 11.5, color: "var(--error)", marginTop: 4 }}>
                  {tcStatus.note}
                </div>
              )}
            </Field>
            <Field
              label="Factor de utilidad %"
              hint="Aplicado de forma transparente al cliente final."
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="number"
                  min={0}
                  max={200}
                  className="input"
                  style={{ width: 100 }}
                  value={form.factorUtilidad}
                  onChange={(e) =>
                    upd(
                      "factorUtilidad",
                      parseFloatSafe(e.target.value, { min: 0, max: 200 })
                    )
                  }
                />
                <span style={{ color: "var(--accent)", fontSize: 13, fontWeight: 500 }}>
                  × {(1 + (form.factorUtilidad || 0) / 100).toFixed(2)}
                </span>
              </div>
            </Field>
          </div>

          {/* ECM info */}
          {ecmSelection && (
            <div
              className="card"
              style={{
                padding: 14,
                background: "var(--accent-soft)",
                borderColor: "var(--accent-soft-2)",
                fontSize: 13,
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 6,
                  color: "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                ECM auto-calculado
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 4,
                }}
              >
                <div>Modelo: <strong>{ecmSelection.modelo}</strong></div>
                <div>Corriente: <strong>{ecmSelection.corriente} A</strong></div>
                <div>TP: <strong>{ecmSelection.tpRatio}</strong></div>
                <div>TC: <strong>{ecmSelection.tcRatio}</strong></div>
              </div>
              {ecmSelection.catalogConceptId ? (
                <div
                  style={{
                    marginTop: 8,
                    color: "var(--success)",
                    fontWeight: 500,
                    fontSize: 12,
                  }}
                >
                  ✓ Disponible en catálogo (ID {ecmSelection.catalogConceptId}) — se insertará automáticamente
                </div>
              ) : (
                <div
                  style={{
                    marginTop: 8,
                    color: "var(--warn)",
                    fontWeight: 500,
                    fontSize: 12,
                  }}
                >
                  ⚠ Combinación no disponible en catálogo actual
                </div>
              )}
            </div>
          )}
          {ecmError && (
            <div
              className="card"
              style={{
                padding: 12,
                background: "var(--error-soft)",
                borderColor: "color-mix(in oklab, var(--error) 20%, var(--bg))",
                color: "var(--error)",
                fontSize: 13,
              }}
            >
              {ecmError}
            </div>
          )}

          <Field label="Alcance">
            <textarea
              className="textarea"
              value={form.alcance}
              onChange={(e) => upd("alcance", e.target.value)}
              rows={2}
            />
          </Field>
        </Section>

        {/* ── 3. Términos y Condiciones ──────────────────── */}
        <Section number={3} title="Términos y Condiciones">
          <div
            className="field-row"
            style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}
          >
            <Field label="Anticipo %">
              <input
                type="number"
                min={0}
                max={100}
                className="input"
                value={form.anticipoPct}
                onChange={(e) => {
                  if (e.target.value === "") return;
                  const val = parsePercent(e.target.value);
                  setForm((prev) => ({
                    ...prev,
                    anticipoPct: val,
                    finiquitoPct: Math.round((100 - val) * 100) / 100,
                  }));
                }}
              />
            </Field>
            <Field label="Finiquito %">
              <input
                type="number"
                min={0}
                max={100}
                className="input"
                value={form.finiquitoPct}
                onChange={(e) => {
                  if (e.target.value === "") return;
                  const val = parsePercent(e.target.value);
                  setForm((prev) => ({
                    ...prev,
                    finiquitoPct: val,
                    anticipoPct: Math.round((100 - val) * 100) / 100,
                  }));
                }}
              />
            </Field>
            <Field label="Tiempo de ejecución">
              <select
                className="select"
                value={form.diasHabiles}
                onChange={(e) => upd("diasHabiles", parsePositiveInt(e.target.value))}
              >
                {[5, 10, 15, 20, 25, 30, 45, 60, 90].map((d) => (
                  <option key={d} value={d}>
                    {d} días hábiles
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Vigencia">
              <select
                className="select"
                value={form.vigenciaDias}
                onChange={(e) => upd("vigenciaDias", parsePositiveInt(e.target.value))}
              >
                {[15, 30, 45, 60, 90].map((d) => (
                  <option key={d} value={d}>
                    {d} días
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Section>

        {/* ── Acciones ──────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 24,
            paddingTop: 16,
            borderTop: "1px solid var(--border)",
          }}
        >
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <div style={{ flex: 1 }} />
          <button
            className="btn btn-primary"
            onClick={handleCreate}
            disabled={!form.proyecto.trim()}
          >
            Crear cotización
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Subcomponentes
// ═══════════════════════════════════════════════════════════════

function Section({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="card-head">
        <span
          style={{
            display: "inline-grid",
            placeItems: "center",
            width: 22,
            height: 22,
            borderRadius: 6,
            background: "var(--bg-2)",
            border: "1px solid var(--border)",
            fontSize: 11,
            fontWeight: 500,
            color: "var(--fg-3)",
          }}
          aria-hidden
        >
          {number}
        </span>
        <h3>{title}</h3>
      </div>
      <div
        className="card-pad"
        style={{ display: "flex", flexDirection: "column", gap: 14 }}
      >
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <label className="label">
        {label}
        {required && <span className="req">*</span>}
      </label>
      {children}
      {hint && <span className="help">{hint}</span>}
    </div>
  );
}
