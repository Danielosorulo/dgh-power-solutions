// ═══════════════════════════════════════════════════════════════
// Tipos de Cotización — DGH Power Solutions (catálogo único)
// ═══════════════════════════════════════════════════════════════

import type { CatalogBlock, CurrencyCode, TipoInstalacion } from "./catalog";
import type { ECMSelection } from "./ecm";

// ── Item de cotización ─────────────────────────────────────
export interface QuoteItem {
  id: string;
  conceptoId: string;
  codigo: string;
  descripcion: string;
  bloque: CatalogBlock;
  unidad: string;
  cantidad: number;
  precioUnitario: number;
  moneda: CurrencyCode;
  autoGenerado?: boolean;
  origen?: "catalogo" | "ecm_auto";
  nota?: string;
  /** Descripción larga opcional para PDF (cuando difiere de `descripcion`). */
  descPDF?: string;
}

// ── Cotización ─────────────────────────────────────────────
export interface Quote {
  id: string;
  folio: string;
  cliente: string;
  proyecto: string;
  fecha: string;
  observaciones: string;
  items: QuoteItem[];

  // Datos técnicos
  tension: string;
  tipoInstalacion: TipoInstalacion;
  kva: number | "";
  tipoCambio: number;
  indirectosPct: number;
  ivaPct: number;
  alcance: string;
  ecm: ECMSelection | null;

  // Términos y condiciones
  anticipoPct: number;
  finiquitoPct: number;
  diasHabiles: number;
  vigenciaDias: number;

  // Datos opcionales del cliente
  atencion?: string;
  lugar?: string;
  factorUtilidad?: number;
}

// ── Totales ────────────────────────────────────────────────
export interface QuoteTotals {
  byBloque: Record<CatalogBlock, number>;
  subtotal: number;
  indirectos: number;
  iva: number;
  total: number;
}

// ── Form data ──────────────────────────────────────────────
export interface QuoteFormData {
  cliente: string;
  proyecto: string;
  tension: string;
  tipoInstalacion: TipoInstalacion;
  kva: string;
  tipoCambio: number;
  alcance: string;
  ecm: ECMSelection | null;
  anticipoPct: number;
  finiquitoPct: number;
  diasHabiles: number;
  vigenciaDias: number;
  atencion?: string;
  lugar?: string;
  factorUtilidad?: number;
}
