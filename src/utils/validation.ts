// ═══════════════════════════════════════════════════════════════
// Helpers de parseo seguro de inputs numéricos.
//
// Antes el patrón en toda la base era `parseFloat(e.target.value) || 0`,
// que tiene tres problemas:
//   1. `parseFloat("0")` también es 0, así que el `|| 0` no añade nada
//      ahí, pero `parseFloat("")` y `parseFloat("abc")` devuelven NaN
//      y eso sí caía al 0 — silenciando errores reales.
//   2. No hay clamp: el usuario puede meter -50 en un % y nadie avisa.
//   3. `parseInt(x)` sin radix → comportamiento dependiente del input.
//
// `parseFloatSafe` y `parseIntSafe` resuelven los tres con clamp
// opcional y fallback explícito.
// ═══════════════════════════════════════════════════════════════

export interface ParseNumberOptions {
  /** Valor devuelto cuando el input está vacío o es NaN. Default: 0. */
  fallback?: number;
  /** Cota inferior (inclusive). El resultado se clampa. */
  min?: number;
  /** Cota superior (inclusive). El resultado se clampa. */
  max?: number;
}

/**
 * Parsea un string a `number` con fallback y clamp opcionales.
 * Acepta también `number` (paso a paso si el handler ya lo entrega así).
 */
export function parseFloatSafe(
  value: string | number,
  opts: ParseNumberOptions = {}
): number {
  const { fallback = 0, min, max } = opts;
  const n = typeof value === "number" ? value : parseFloat(value);
  let result = Number.isFinite(n) ? n : fallback;
  if (typeof min === "number" && result < min) result = min;
  if (typeof max === "number" && result > max) result = max;
  return result;
}

/**
 * Parsea un string a `number` entero con fallback y clamp.
 * Equivalente a `parseFloatSafe` pero trunca y siempre pasa radix 10.
 */
export function parseIntSafe(
  value: string | number,
  opts: ParseNumberOptions = {}
): number {
  const { fallback = 0, min, max } = opts;
  const n = typeof value === "number" ? Math.trunc(value) : parseInt(value, 10);
  let result = Number.isFinite(n) ? n : fallback;
  if (typeof min === "number" && result < min) result = min;
  if (typeof max === "number" && result > max) result = max;
  return result;
}

/** Atajos para los rangos más comunes en el cotizador. */
export const parsePercent = (v: string | number, fallback = 0): number =>
  parseFloatSafe(v, { fallback, min: 0, max: 100 });

export const parseNonNegative = (v: string | number, fallback = 0): number =>
  parseFloatSafe(v, { fallback, min: 0 });

export const parsePositiveInt = (v: string | number, fallback = 1): number =>
  parseIntSafe(v, { fallback, min: 1 });
