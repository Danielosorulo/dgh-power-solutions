// ═══════════════════════════════════════════════════════════════
// Datos de empresa — DGH Power Solutions
// ═══════════════════════════════════════════════════════════════

export const EMPRESA = {
  nombre: "DGH Power Solutions",
  razonSocial: "DANIEL GARCIA HINOJOS",
  giro: "Servicios de ingeniería eléctrica",
  direccion: "Monterrey, Nuevo León",
  rfc: "GAHD9412149D7",
  telefono: "811-6122-143",
  email: "ventury94@live.com",
  ubicacion: "Monterrey, Nuevo León",
  contacto: "Daniel García",
  /**
   * PENDIENTE (Daniel): número de UVIE y de acreditación EMA.
   * Mientras estén vacíos no se imprimen en el PDF ni en la vista previa.
   * Ejemplo de formato: uvie: "UVSEIE-123-A", acreditacionEMA: "UVIE-123".
   */
  uvie: "",
  acreditacionEMA: "",
} as const;

/** Líneas del bloque "datos del emisor" (encabezado del PDF y vista previa). */
export function emisorLines(): string[] {
  const lines = [
    `${EMPRESA.razonSocial} · RFC ${EMPRESA.rfc}`,
    `${EMPRESA.ubicacion} · Tel. ${EMPRESA.telefono}`,
    EMPRESA.email,
  ];
  const acred = [
    EMPRESA.uvie ? `UVIE ${EMPRESA.uvie}` : "",
    EMPRESA.acreditacionEMA ? `Acreditación EMA ${EMPRESA.acreditacionEMA}` : "",
  ].filter(Boolean);
  if (acred.length) lines.push(acred.join(" · "));
  return lines;
}
