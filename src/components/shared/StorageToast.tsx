// ═══════════════════════════════════════════════════════════════
// Banner que avisa cuando localStorage falla al guardar.
// Antes el error se silenciaba con `catch {}` y el usuario creía
// que su cotización se había guardado cuando no era así.
// ═══════════════════════════════════════════════════════════════

import { useEffect, useState } from "react";
import { onStorageError, type StorageErrorEvent } from "../../utils/storage";

const KEY_LABELS: Record<string, string> = {
  "cotizador-dgh-quotes": "el historial de cotizaciones",
  "cotizador-dgh-catalog": "el catálogo",
  "cotizador-dgh-folios": "el contador de folios",
};

function describe(e: StorageErrorEvent): string {
  const target = KEY_LABELS[e.key] ?? `la clave "${e.key}"`;
  switch (e.reason) {
    case "quota_exceeded":
      return `No se pudo guardar ${target}: el almacenamiento del navegador está lleno (~5 MB). Descarga un respaldo (Herramientas → Respaldo) y borra cotizaciones antiguas para liberar espacio.`;
    case "unavailable":
      return `No se pudo acceder al almacenamiento del navegador para ${target}. Verifica que no estés en modo privado.`;
    case "unknown":
    default:
      return `Error guardando ${target}. Tus últimos cambios podrían no estar persistidos.`;
  }
}

export function StorageToast() {
  const [event, setEvent] = useState<StorageErrorEvent | null>(null);

  useEffect(() => {
    return onStorageError((e) => setEvent(e));
  }, []);

  if (!event) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        maxWidth: 420,
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderLeft: "4px solid #dc2626",
        borderRadius: 8,
        padding: "14px 16px",
        boxShadow: "0 10px 25px rgba(0,0,0,.15)",
        zIndex: 9999,
        fontSize: 14,
        color: "#7f1d1d",
        lineHeight: 1.45,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div style={{ fontSize: 18, lineHeight: 1 }} aria-hidden>
          ⚠️
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            Error de guardado
          </div>
          <div>{describe(event)}</div>
        </div>
        <button
          onClick={() => setEvent(null)}
          aria-label="Cerrar aviso"
          style={{
            background: "transparent",
            border: "none",
            color: "#7f1d1d",
            cursor: "pointer",
            fontSize: 18,
            lineHeight: 1,
            padding: 0,
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}
