// ═══════════════════════════════════════════════════════════════
// Utilidades del Catálogo
// ═══════════════════════════════════════════════════════════════

import type { CatalogConcept, CatalogBlock, TensionUI, TipoInstalacion } from "../types/catalog";

/**
 * Filtra el catálogo por búsqueda de texto
 */
export function searchCatalog(
  catalog: CatalogConcept[],
  query: string
): CatalogConcept[] {
  if (!query.trim()) return catalog;
  const q = query.toLowerCase();
  return catalog.filter(
    (c) =>
      c.descripcion.toLowerCase().includes(q) ||
      c.codigo.toLowerCase().includes(q) ||
      c.rubroInterno.toLowerCase().includes(q) ||
      c.rubroExterno.toLowerCase().includes(q)
  );
}

/**
 * Filtra el catálogo por bloque
 */
export function filterByBloque(
  catalog: CatalogConcept[],
  bloque: CatalogBlock | "Todos"
): CatalogConcept[] {
  if (bloque === "Todos") return catalog;
  return catalog.filter((c) => c.bloque === bloque);
}

/**
 * Filtra el catálogo por tensión
 */
export function filterByTension(
  catalog: CatalogConcept[],
  tension: TensionUI | "Todos"
): CatalogConcept[] {
  if (tension === "Todos") return catalog;
  return catalog.filter((c) => {
    if (tension === "13 kV") return c.aplica13_8kv;
    if (tension === "23 kV") return c.aplica23kv;
    if (tension === "33 kV") return c.aplica34_5kv;
    return true;
  });
}

/**
 * Filtra el catálogo por tipo de instalación
 */
export function filterByInstalacion(
  catalog: CatalogConcept[],
  inst: TipoInstalacion | "Todos"
): CatalogConcept[] {
  if (inst === "Todos") return catalog;
  return catalog.filter((c) =>
    inst === "Aérea" ? c.aplicaAereo : c.aplicaSubterraneo
  );
}

/**
 * Aplica todos los filtros al catálogo de forma combinada
 */
export function filterCatalog(
  catalog: CatalogConcept[],
  options: {
    search?: string;
    bloque?: CatalogBlock | "Todos";
    tension?: TensionUI | "Todos";
    instalacion?: TipoInstalacion | "Todos";
    soloActivos?: boolean;
  }
): CatalogConcept[] {
  let result = catalog;

  if (options.soloActivos !== false) {
    result = result.filter((c) => c.activo);
  }
  if (options.bloque && options.bloque !== "Todos") {
    result = filterByBloque(result, options.bloque);
  }
  if (options.tension && options.tension !== "Todos") {
    result = filterByTension(result, options.tension);
  }
  if (options.instalacion && options.instalacion !== "Todos") {
    result = filterByInstalacion(result, options.instalacion);
  }
  if (options.search) {
    result = searchCatalog(result, options.search);
  }

  return result;
}

/**
 * Filtra conceptos compatibles con una cotización (tensión + instalación)
 */
export function getCompatibleConcepts(
  catalog: CatalogConcept[],
  tension: TensionUI,
  instalacion: TipoInstalacion
): CatalogConcept[] {
  return catalog.filter((c) => {
    if (!c.activo) return false;
    const tensionOk =
      (tension === "13 kV" && c.aplica13_8kv) ||
      (tension === "23 kV" && c.aplica23kv) ||
      (tension === "33 kV" && c.aplica34_5kv);
    const instOk =
      instalacion === "Aérea" ? c.aplicaAereo : c.aplicaSubterraneo;
    return tensionOk && instOk;
  });
}

/**
 * Cuenta conceptos activos por bloque
 */
export function countByBloque(
  catalog: CatalogConcept[]
): Record<CatalogBlock, number> {
  const counts: Record<CatalogBlock, number> = {
    Equipos: 0,
    Materiales: 0,
    Servicios: 0,
    "Mano de obra": 0,
  };
  catalog.filter((c) => c.activo).forEach((c) => {
    counts[c.bloque]++;
  });
  return counts;
}

// ─── Persistencia del catálogo ──────────────────────────────────

/** Forma guardada en localStorage. */
export interface StoredCatalog {
  concepts: CatalogConcept[];
  /** IDs de conceptos base que el usuario borró (no se vuelven a agregar). */
  removedIds: string[];
  /** true en cuanto el usuario cambió algo; si es false se usa el catálogo base. */
  customized: boolean;
}

const BLOCKS: CatalogBlock[] = ["Equipos", "Materiales", "Servicios", "Mano de obra"];

/** Valida un concepto leído de almacenamiento o de un archivo importado. */
export function isValidConcept(v: unknown): v is CatalogConcept {
  if (!v || typeof v !== "object") return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c.id === "string" &&
    c.id.length > 0 &&
    typeof c.descripcion === "string" &&
    typeof c.unidad === "string" &&
    typeof c.precioUnitario === "number" &&
    Number.isFinite(c.precioUnitario) &&
    (c.moneda === "USD" || c.moneda === "MXN") &&
    BLOCKS.includes(c.bloque as CatalogBlock)
  );
}

export function isValidCatalogState(v: unknown): boolean {
  if (!v || typeof v !== "object") return false;
  const s = v as Record<string, unknown>;
  return (
    Array.isArray(s.concepts) &&
    s.concepts.every(isValidConcept) &&
    Array.isArray(s.removedIds) &&
    typeof s.customized === "boolean"
  );
}

/**
 * Une el catálogo guardado con el catálogo base del código:
 * - Si nunca se personalizó, se usa el base tal cual.
 * - Si sí, se respeta lo guardado y se agregan al final los conceptos base
 *   nuevos que no estén guardados ni hayan sido borrados a propósito.
 */
export function mergeCatalogWithBase(
  stored: StoredCatalog,
  base: CatalogConcept[]
): StoredCatalog {
  if (!stored.customized) {
    return { concepts: base, removedIds: [], customized: false };
  }
  const present = new Set(stored.concepts.map((c) => c.id));
  const removed = new Set(stored.removedIds);
  const nuevos = base.filter((b) => !present.has(b.id) && !removed.has(b.id));
  return {
    ...stored,
    concepts: nuevos.length ? [...stored.concepts, ...nuevos] : stored.concepts,
  };
}
