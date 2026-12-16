// ═══════════════════════════════════════════════════════════════
// Utilidades de moneda — Sistema dual USD/MXN
// Equipos en USD, todo lo demás en MXN
// Totales siempre en MXN usando tipo de cambio
// ═══════════════════════════════════════════════════════════════

import type { CatalogBlock, CurrencyCode } from "../types/catalog";

/**
 * Formatea un monto en USD (estilo es-MX)
 */
export function fmtUSD(n: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);
}

/**
 * Formatea un monto en MXN (con sufijo " MXN")
 */
export function fmtMXN(n: number): string {
  return (
    "$" +
    new Intl.NumberFormat("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n) +
    " MXN"
  );
}

/**
 * Formatea un monto según su moneda
 */
export function fmtCurrency(amount: number, moneda: CurrencyCode): string {
  return moneda === "USD" ? fmtUSD(amount) : fmtMXN(amount);
}

/**
 * Convierte un monto a MXN según la MONEDA del concepto (no su bloque).
 * - USD: amount × tipoCambio
 * - MXN: amount sin conversión
 * Antes dependía del bloque ("Equipos" = USD); eso sumaba como pesos
 * cualquier material capturado en dólares.
 */
export function toMXN(
  amount: number,
  moneda: CurrencyCode,
  tipoCambio: number
): number {
  return moneda === "USD" ? amount * tipoCambio : amount;
}

/**
 * Convierte un monto a MXN según la moneda directamente
 */
export function convertToMXN(
  amount: number,
  moneda: CurrencyCode,
  tipoCambio: number
): number {
  return moneda === "USD" ? amount * tipoCambio : amount;
}

/**
 * Devuelve la moneda correspondiente a un bloque
 */
export function bloqueMoneda(bloque: CatalogBlock): CurrencyCode {
  return bloque === "Equipos" ? "USD" : "MXN";
}

/**
 * Tipo de cambio por defecto (solo si nunca se ha capturado uno).
 * El formulario de nueva cotización recuerda el último tipo de cambio
 * usado y puede traer el FIX de Banxico desde /api/tipo-cambio.
 */
export const DEFAULT_TIPO_CAMBIO = 17.5;

const LAST_TC_KEY = "cotizador-dgh-ultimo-tc";

/** Último tipo de cambio usado en este navegador (o el valor por defecto). */
export function getLastTipoCambio(): number {
  try {
    const raw = localStorage.getItem(LAST_TC_KEY);
    const n = raw ? parseFloat(raw) : NaN;
    return Number.isFinite(n) && n > 0 ? n : DEFAULT_TIPO_CAMBIO;
  } catch {
    return DEFAULT_TIPO_CAMBIO;
  }
}

export function setLastTipoCambio(tc: number): void {
  if (!Number.isFinite(tc) || tc <= 0) return;
  try {
    localStorage.setItem(LAST_TC_KEY, String(tc));
  } catch {
    // sin almacenamiento disponible: no pasa nada
  }
}

export interface FixBanxico {
  tipoCambio: number;
  /** Fecha de publicación tal como la da Banxico (dd/mm/aaaa). */
  fecha: string;
}

/**
 * Consulta el tipo de cambio FIX de Banxico a través de la función
 * serverless /api/tipo-cambio (requiere BANXICO_TOKEN en Vercel).
 * Lanza un Error con mensaje en español si no está disponible.
 */
export async function fetchFixBanxico(): Promise<FixBanxico> {
  let res: Response;
  try {
    res = await fetch("/api/tipo-cambio", { headers: { Accept: "application/json" } });
  } catch {
    throw new Error("No hay conexión para consultar a Banxico.");
  }
  const body = (await res.json().catch(() => null)) as
    | { tipoCambio?: number; fecha?: string; error?: string }
    | null;
  if (!res.ok || !body || typeof body.tipoCambio !== "number") {
    throw new Error(body?.error || "No se pudo obtener el tipo de cambio de Banxico.");
  }
  return { tipoCambio: body.tipoCambio, fecha: body.fecha ?? "" };
}
