// ═══════════════════════════════════════════════════════════════
// Tipos del Catálogo — DGH Power Solutions (catálogo único)
// ═══════════════════════════════════════════════════════════════

export type CurrencyCode = "USD" | "MXN";

// ── Bloques del catálogo ───────────────────────────────────
export type CatalogBlock = "Equipos" | "Materiales" | "Servicios" | "Mano de obra";

export const CATALOG_BLOCKS: CatalogBlock[] = [
  "Equipos",
  "Materiales",
  "Servicios",
  "Mano de obra",
];

export const BLOCK_COLORS: Record<CatalogBlock, string> = {
  Equipos: "#2563eb",
  Materiales: "#059669",
  Servicios: "#d97706",
  "Mano de obra": "#dc2626",
};

// ── Concepto de catálogo ───────────────────────────────────
export interface CatalogConcept {
  id: string;
  codigo: string;
  rubroInterno: string;
  catalogoOriginal: string;
  rubroExterno: string;
  descripcion: string;
  unidad: string;
  bloque: CatalogBlock;
  precioUnitario: number;
  moneda: CurrencyCode;
  aplica13_8kv: boolean;
  aplica23kv: boolean;
  aplica34_5kv: boolean;
  aplicaAereo: boolean;
  aplicaSubterraneo: boolean;
  activo: boolean;
  origen?: string;
  metadata?: Record<string, unknown>;
}

// ── Estructura CFE ─────────────────────────────────────────
export interface EstructuraCFE {
  cod: string;
  desc: string;
}

// ── Tensión e instalación ──────────────────────────────────
export type TensionUI = "13 kV" | "23 kV" | "33 kV";
export type TensionReal = "13.8 kV" | "23 kV" | "34.5 kV";
export type TipoInstalacion = "Aérea" | "Subterránea";

export const TENSION_OPTIONS: TensionUI[] = ["13 kV", "23 kV", "33 kV"];
export const INSTALACION_OPTIONS: TipoInstalacion[] = ["Aérea", "Subterránea"];
