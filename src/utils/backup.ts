// ═══════════════════════════════════════════════════════════════
// Respaldo y restauración — archivo JSON con TODO lo que vive en el
// navegador: cotizaciones, catálogo y contador de folios.
//
// Restaurar NUNCA borra cotizaciones existentes: agrega las que no
// estén (por id) y deja intactas las que ya existen.
// ═══════════════════════════════════════════════════════════════

import type { Quote } from "../types/quote";
import type { CatalogConcept } from "../types/catalog";
import type { FolioCounter } from "./quoteUtils";
import { isValidConcept } from "./catalogUtils";

export const BACKUP_FORMAT = "cotizador-dgh-respaldo";
export const BACKUP_VERSION = 1;
export const CATALOG_EXPORT_FORMAT = "cotizador-dgh-catalogo";

export interface BackupFile {
  formato: typeof BACKUP_FORMAT;
  version: number;
  creado: string; // ISO
  cotizaciones: Quote[];
  catalogo: CatalogConcept[];
  folios: FolioCounter;
}

export interface CatalogExportFile {
  formato: typeof CATALOG_EXPORT_FORMAT;
  version: number;
  creado: string;
  catalogo: CatalogConcept[];
}

export function buildBackup(
  cotizaciones: Quote[],
  catalogo: CatalogConcept[],
  folios: FolioCounter,
  now: Date = new Date()
): BackupFile {
  return {
    formato: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    creado: now.toISOString(),
    cotizaciones,
    catalogo,
    folios,
  };
}

export function buildCatalogExport(catalogo: CatalogConcept[], now: Date = new Date()): CatalogExportFile {
  return { formato: CATALOG_EXPORT_FORMAT, version: 1, creado: now.toISOString(), catalogo };
}

function isValidQuote(v: unknown): v is Quote {
  if (!v || typeof v !== "object") return false;
  const q = v as Record<string, unknown>;
  return (
    typeof q.id === "string" &&
    typeof q.folio === "string" &&
    typeof q.proyecto === "string" &&
    Array.isArray(q.items) &&
    typeof q.tipoCambio === "number"
  );
}

function isValidCounter(v: unknown): v is FolioCounter {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  return Object.values(v as Record<string, unknown>).every(
    (n) => typeof n === "number" && Number.isFinite(n) && n >= 0
  );
}

/** Lee y valida un archivo de respaldo completo. Lanza Error en español. */
export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  const d = data as Partial<BackupFile> | null;
  if (!d || d.formato !== BACKUP_FORMAT) {
    throw new Error("El archivo no es un respaldo del Cotizador DGH.");
  }
  if (!Array.isArray(d.cotizaciones) || !d.cotizaciones.every(isValidQuote)) {
    throw new Error("El respaldo tiene cotizaciones con un formato no reconocido.");
  }
  if (!Array.isArray(d.catalogo) || !d.catalogo.every(isValidConcept)) {
    throw new Error("El respaldo tiene un catálogo con un formato no reconocido.");
  }
  return {
    formato: BACKUP_FORMAT,
    version: typeof d.version === "number" ? d.version : 1,
    creado: typeof d.creado === "string" ? d.creado : "",
    cotizaciones: d.cotizaciones,
    catalogo: d.catalogo,
    folios: isValidCounter(d.folios) ? d.folios : {},
  };
}

/**
 * Lee un catálogo exportado. Acepta también un respaldo completo
 * (toma solo su catálogo). Lanza Error en español.
 */
export function parseCatalogFile(text: string): CatalogConcept[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  const d = data as { formato?: string; catalogo?: unknown } | null;
  if (!d || (d.formato !== CATALOG_EXPORT_FORMAT && d.formato !== BACKUP_FORMAT)) {
    throw new Error("El archivo no es un catálogo del Cotizador DGH.");
  }
  if (!Array.isArray(d.catalogo) || d.catalogo.length === 0 || !d.catalogo.every(isValidConcept)) {
    throw new Error("El catálogo del archivo está vacío o tiene un formato no reconocido.");
  }
  return d.catalogo as CatalogConcept[];
}

/**
 * Fusiona cotizaciones del respaldo con las existentes sin borrar nada:
 * agrega las que no existen (por id); las que ya existen se quedan igual.
 */
export function mergeQuotes(
  existentes: Quote[],
  delRespaldo: Quote[]
): { merged: Quote[]; agregadas: number; omitidas: number } {
  const ids = new Set(existentes.map((q) => q.id));
  const nuevas = delRespaldo.filter((q) => !ids.has(q.id));
  return {
    merged: [...existentes, ...nuevas],
    agregadas: nuevas.length,
    omitidas: delRespaldo.length - nuevas.length,
  };
}

/** Une dos contadores de folio tomando el mayor por año. */
export function mergeCounters(a: FolioCounter, b: FolioCounter): FolioCounter {
  const out: FolioCounter = { ...a };
  for (const [k, v] of Object.entries(b)) {
    out[k] = Math.max(out[k] ?? 0, v);
  }
  return out;
}

/** Descarga un objeto como archivo JSON en el navegador. */
export function downloadJSON(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const LAST_BACKUP_KEY = "cotizador-dgh-ultimo-respaldo";

export function getLastBackupAt(): string | null {
  try {
    return localStorage.getItem(LAST_BACKUP_KEY);
  } catch {
    return null;
  }
}

export function setLastBackupAt(iso: string): void {
  try {
    localStorage.setItem(LAST_BACKUP_KEY, iso);
  } catch {
    // sin almacenamiento
  }
}

/** Días desde el último respaldo (null = nunca). */
export function daysSinceBackup(lastIso: string | null, now: Date = new Date()): number | null {
  if (!lastIso) return null;
  const t = Date.parse(lastIso);
  if (!Number.isFinite(t)) return null;
  return Math.floor((now.getTime() - t) / 86_400_000);
}
