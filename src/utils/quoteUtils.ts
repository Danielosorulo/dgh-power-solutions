// ═══════════════════════════════════════════════════════════════
// Utilidades de Cotización — DGH Power Solutions (catálogo único)
// ═══════════════════════════════════════════════════════════════

import type { CatalogBlock, CatalogConcept } from "../types/catalog";
import type { Quote, QuoteItem, QuoteTotals } from "../types/quote";
import type { ECMSelection } from "../types/ecm";
import { CATALOG_BLOCKS } from "../types/catalog";
import { toMXN, fmtMXN } from "./currencyUtils";

// ─── Folios ────────────────────────────────────────────────────
// Formato nuevo: DGH-AAAA-NNNN (consecutivo por año).
// Antes el folio era COT-NNNN = número de cotizaciones guardadas + 1, así
// que al borrar una se repetía un folio ya enviado. Ahora el consecutivo
// sale del mayor folio del año ya usado (en cotizaciones existentes y en
// un contador que nunca baja), por lo que borrar no libera folios.
// Los folios COT-NNNN existentes se conservan tal cual.

export const FOLIO_PREFIX = "DGH";
const FOLIO_RE = /^DGH-(\d{4})-(\d+)$/;

/** Extrae {anio, numero} de un folio DGH-AAAA-NNNN, o null. */
export function parseFolio(folio: string): { anio: number; numero: number } | null {
  const m = FOLIO_RE.exec(folio.trim());
  if (!m) return null;
  return { anio: Number(m[1]), numero: Number(m[2]) };
}

export function formatFolio(anio: number, numero: number): string {
  return `${FOLIO_PREFIX}-${anio}-${String(numero).padStart(4, "0")}`;
}

/** Contador persistido: último número usado por año. */
export type FolioCounter = Record<string, number>;

/**
 * Calcula el siguiente folio para el año dado.
 * @param existingFolios folios de las cotizaciones guardadas
 * @param counter último número usado por año (nunca baja al borrar)
 */
export function nextFolio(
  existingFolios: string[],
  counter: FolioCounter = {},
  anio: number = new Date().getFullYear()
): string {
  let max = counter[String(anio)] ?? 0;
  for (const f of existingFolios) {
    const p = parseFolio(f);
    if (p && p.anio === anio && p.numero > max) max = p.numero;
  }
  return formatFolio(anio, max + 1);
}

/** Registra en el contador un folio ya usado (si es mayor al guardado). */
export function bumpFolioCounter(counter: FolioCounter, folio: string): FolioCounter {
  const p = parseFolio(folio);
  if (!p) return counter;
  const key = String(p.anio);
  if ((counter[key] ?? 0) >= p.numero) return counter;
  return { ...counter, [key]: p.numero };
}

/**
 * @deprecated Formato anterior COT-NNNN. Se mantiene solo como
 * referencia; usa `nextFolio()`.
 */
export function generateFolio(existingCount: number): string {
  return `COT-${String(existingCount + 1).padStart(4, "0")}`;
}

/**
 * Genera un ID único (UUID v4) para una entidad.
 */
export function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
    bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`;
}

/** @deprecated Usa `generateId()`. */
export function generateItemId(): string {
  return generateId();
}

/** Fecha actual en formato `YYYY-MM-DD` (zona local). */
export function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Crea un QuoteItem a partir de un concepto del catálogo.
 */
export function createQuoteItem(
  concept: CatalogConcept,
  options?: { autoGenerado?: boolean; origen?: "catalogo" | "ecm_auto"; nota?: string }
): QuoteItem {
  return {
    id: generateId(),
    conceptoId: concept.id,
    codigo: concept.codigo,
    descripcion: concept.descripcion,
    bloque: concept.bloque,
    unidad: concept.unidad,
    cantidad: 1,
    precioUnitario: concept.precioUnitario,
    moneda: concept.moneda,
    autoGenerado: options?.autoGenerado || false,
    origen: options?.origen || "catalogo",
    nota: options?.nota || "",
  };
}

/**
 * Crea un QuoteItem de ECM auto-insertado.
 */
export function createECMQuoteItem(
  concept: CatalogConcept,
  ecm: ECMSelection
): QuoteItem {
  return createQuoteItem(concept, {
    autoGenerado: true,
    origen: "ecm_auto",
    nota: `Auto: ${ecm.modelo}, TC ${ecm.tcRatio}, TP ${ecm.tpRatio}, ${ecm.corriente} A`,
  });
}

/**
 * Calcula totales de una cotización por bloque CDC.
 * Factor de utilidad se aplica como multiplicador transparente.
 * Cada partida se convierte a MXN según SU moneda (USD × tipoCambio).
 */
export function calculateTotals(quote: Quote): QuoteTotals {
  const tc = quote.tipoCambio;
  const factorMult = 1 + (quote.factorUtilidad ?? 0) / 100;
  const byBloque: Record<CatalogBlock, number> = {
    Equipos: 0,
    Materiales: 0,
    Servicios: 0,
    "Mano de obra": 0,
  };

  quote.items.forEach((it) => {
    byBloque[it.bloque] +=
      toMXN(it.cantidad * it.precioUnitario, it.moneda, tc) * factorMult;
  });

  const subtotal = Object.values(byBloque).reduce((a, b) => a + b, 0);
  const indirectos = subtotal * (quote.indirectosPct / 100);
  const baseIva = subtotal + indirectos;
  const iva = baseIva * (quote.ivaPct / 100);

  return {
    byBloque,
    subtotal,
    indirectos,
    iva,
    total: baseIva + iva,
  };
}

/**
 * Agrupa items por bloque.
 */
export function groupItemsByBloque(
  items: QuoteItem[]
): Record<string, QuoteItem[]> {
  const groups: Record<string, QuoteItem[]> = {};
  items.forEach((item) => {
    const bucket = groups[item.bloque] ?? (groups[item.bloque] = []);
    bucket.push(item);
  });
  return groups;
}

/**
 * Exporta cotización a JSON estructurado.
 */
export function exportQuoteJSON(quote: Quote): string {
  const totals = calculateTotals(quote);
  const itemsByBloque = groupItemsByBloque(quote.items);

  const data = {
    proyecto: quote.proyecto,
    cliente: quote.cliente,
    tension_kv: quote.tension,
    tipo_instalacion: quote.tipoInstalacion,
    alcance: quote.alcance,
    folio: quote.folio,
    fecha: quote.fecha,
    ecm: quote.ecm || null,
    tipo_cambio: quote.tipoCambio,
    moneda: "MXN",
    bloques: {} as Record<string, unknown[]>,
    resumen_economico: {
      equipos_mxn: totals.byBloque.Equipos,
      materiales_mxn: totals.byBloque.Materiales,
      servicios_mxn: totals.byBloque.Servicios,
      mano_de_obra_mxn: totals.byBloque["Mano de obra"],
      subtotal_general_mxn: totals.subtotal,
      indirectos_utilidad_mxn: totals.indirectos,
      iva_mxn: totals.iva,
      total_final_mxn: totals.total,
    },
    observaciones: quote.observaciones ? [quote.observaciones] : [],
  };

  CATALOG_BLOCKS.forEach((b) => {
    const key = b === "Mano de obra" ? "mano_de_obra" : b.toLowerCase();
    data.bloques[key] = (itemsByBloque[b] || []).map((it) => ({
      codigo: it.codigo,
      concepto: it.descripcion,
      unidad: it.unidad,
      cantidad: it.cantidad,
      pu_original: it.precioUnitario,
      moneda_pu: it.moneda,
      importe_mxn: toMXN(it.cantidad * it.precioUnitario, it.moneda, quote.tipoCambio),
      nota: it.nota || "",
    }));
  });

  return JSON.stringify(data, null, 2);
}

/**
 * Escapa un valor para CSV: siempre entre comillas y comillas internas dobladas.
 * Si un texto empieza con = + @ (fórmula de Excel) se antepone un apóstrofo.
 */
export function csvCell(value: unknown): string {
  let str = value === null || value === undefined ? "" : String(value);
  if (typeof value === "string" && /^[=+@\t\r]/.test(str)) str = "'" + str;
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Exporta cotización a CSV con BOM (compatible con Excel en español).
 * Todos los campos de texto se escapan (antes la nota podía romper columnas).
 */
export function exportQuoteCSV(quote: Quote): string {
  const tc = quote.tipoCambio;
  let csv =
    "Bloque,Codigo,Concepto,Unidad,Cantidad,P.U.,Moneda P.U.,Importe MXN,Nota\n";

  quote.items.forEach((it) => {
    const importeMXN = toMXN(it.cantidad * it.precioUnitario, it.moneda, tc);
    csv +=
      [
        csvCell(it.bloque),
        csvCell(it.codigo),
        csvCell(it.descripcion),
        csvCell(it.unidad),
        it.cantidad,
        it.precioUnitario,
        csvCell(it.moneda),
        importeMXN.toFixed(2),
        csvCell(it.nota || ""),
      ].join(",") + "\n";
  });

  return "\uFEFF" + csv;
}

/** ¿La cotización tiene partidas en dólares? */
export function hasUSDItems(quote: Quote): boolean {
  return quote.items.some((it) => it.moneda === "USD");
}

export interface QuoteTerm {
  title: string;
  text: string;
}

/**
 * Términos y condiciones que se imprimen en la vista previa y en el PDF
 * (una sola fuente para que no se desalineen).
 */
export function buildQuoteTerms(quote: Quote, totalFinal: number): QuoteTerm[] {
  const anticipoPct = quote.anticipoPct ?? 50;
  const finiquitoPct = quote.finiquitoPct ?? 50;
  const diasHabiles = quote.diasHabiles ?? 15;
  const vigenciaDias = quote.vigenciaDias ?? 30;
  const anticipo = totalFinal * (anticipoPct / 100);
  const finiquito = totalFinal * (finiquitoPct / 100);

  const terms: QuoteTerm[] = [
    {
      title: "Condiciones de Pago",
      text: `${anticipoPct}% de anticipo (${fmtMXN(anticipo)}) al inicio de los trabajos y ${finiquitoPct}% de finiquito (${fmtMXN(finiquito)}) contra entrega de los trabajos terminados.`,
    },
    {
      title: "Tiempo de Ejecución",
      text: `El plazo estimado para la ejecución del proyecto es de ${diasHabiles} días hábiles a partir de la recepción del anticipo y la autorización formal para inicio de obra.`,
    },
    {
      title: "Vigencia de la Cotización",
      text: `La presente cotización tiene una vigencia de ${vigenciaDias} días naturales a partir de la fecha de emisión (${quote.fecha}). Transcurrido este plazo, los precios están sujetos a revisión.`,
    },
  ];

  if (hasUSDItems(quote)) {
    terms.push({
      title: "Tipo de Cambio",
      text: `Los conceptos cotizados en dólares se convirtieron a pesos con un tipo de cambio de $${quote.tipoCambio.toFixed(4)} MXN por dólar. El importe en pesos de esos conceptos se ajustará al tipo de cambio FIX publicado por el Banco de México en la fecha de pago.`,
    });
  }

  return terms;
}

/**
 * Asegura que una cotización tenga todos los campos T&C (back-compat).
 */
export function ensureQuoteDefaults(quote: Quote): Quote {
  return {
    ...quote,
    anticipoPct: quote.anticipoPct ?? 50,
    finiquitoPct: quote.finiquitoPct ?? 50,
    diasHabiles: quote.diasHabiles ?? 15,
    vigenciaDias: quote.vigenciaDias ?? 30,
  };
}

/**
 * Valida que una cotización tenga datos mínimos correctos.
 */
export function validateQuote(quote: Quote): string[] {
  const errors: string[] = [];
  if (!quote.proyecto.trim()) errors.push("Falta nombre del proyecto");
  if (quote.tipoCambio <= 0) errors.push("Tipo de cambio debe ser mayor a 0");
  if (quote.indirectosPct < 0) errors.push("Indirectos no puede ser negativo");
  if (quote.ivaPct < 0) errors.push("IVA no puede ser negativo");

  const anticipo = quote.anticipoPct ?? 0;
  const finiquito = quote.finiquitoPct ?? 0;
  if (anticipo < 0 || anticipo > 100) errors.push("Anticipo debe ser entre 0% y 100%");
  if (finiquito < 0 || finiquito > 100) errors.push("Finiquito debe ser entre 0% y 100%");
  if (Math.abs(anticipo + finiquito - 100) > 0.01) {
    errors.push("Anticipo + Finiquito deben sumar 100%");
  }
  if ((quote.diasHabiles ?? 0) <= 0) errors.push("Días hábiles debe ser mayor a 0");
  if ((quote.vigenciaDias ?? 0) <= 0) errors.push("Vigencia debe ser mayor a 0");

  quote.items.forEach((it) => {
    if (it.cantidad < 0) errors.push(`Cantidad negativa en "${it.descripcion}"`);
    if (it.precioUnitario < 0) errors.push(`Precio negativo en "${it.descripcion}"`);
  });
  return errors;
}
