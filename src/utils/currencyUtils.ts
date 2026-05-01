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
 * Convierte un monto a MXN según el bloque
 * - Equipos: amount × tipoCambio (porque el PU está en USD)
 * - Todo lo demás: amount sin conversión (ya en MXN)
 */
export function toMXN(
  amount: number,
  bloque: CatalogBlock,
  tipoCambio: number
): number {
  return bloque === "Equipos" ? amount * tipoCambio : amount;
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
 * Tipo de cambio por defecto
 */
export const DEFAULT_TIPO_CAMBIO = 17.5;
