// ═══════════════════════════════════════════════════════════════
// Estilos compartidos legacy.
//
// La app migró a tokens CSS en `src/styles/tokens.css` (clases
// `.card`, `.btn`, `.input`, `.tbl`, etc.). Sólo quedan aquí los
// estilos que `QuotePreview.tsx` usa para representar el PDF
// visualmente (necesita estética de documento, no de UI de app).
// ═══════════════════════════════════════════════════════════════

import type { CSSProperties } from "react";

export const thStyle: CSSProperties = {
  padding: "8px 12px",
  textAlign: "left",
  fontSize: 12,
  fontWeight: 600,
  color: "#64748b",
  whiteSpace: "nowrap",
};

export const tdStyle: CSSProperties = {
  padding: "8px 12px",
};
