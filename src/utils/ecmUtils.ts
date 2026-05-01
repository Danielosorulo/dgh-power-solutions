// ═══════════════════════════════════════════════════════════════
// Motor ECM — Cálculo automático de Equipo Compacto de Medición
// Fórmula: I(A) = (kVA × 1000) / (√3 × V)
// TC: 10:5 (≤10A), 50:5 (10–50A), 200:5 (50–200A), >200A = fuera de rango
// Prefijo: MK = Aérea, MI = Subterránea
// Sufijo: 17 (13.8kV), 24 (23kV), 36 (34.5kV)
// ═══════════════════════════════════════════════════════════════

import type { TensionUI, TipoInstalacion, CatalogConcept } from "../types/catalog";
import type { ECMSelection, ECMResult } from "../types/ecm";
import { TENSION_MAP, ECM_CONFIG, TC_RANGES, ECM_CATALOG_MAP } from "../data/ecmRules";

/**
 * Calcula el ECM para una combinación kVA / tensión / tipo de instalación
 */
export function calcularECM(
  kva: number,
  tensionLabel: TensionUI,
  tipoInstalacion: TipoInstalacion
): ECMResult {
  const tensionKey = TENSION_MAP[tensionLabel];
  if (!tensionKey || !ECM_CONFIG[tensionKey]) {
    return { error: `Tensión "${tensionLabel}" no válida.` };
  }

  const cfg = ECM_CONFIG[tensionKey];
  const corriente = (kva * 1000) / (Math.sqrt(3) * cfg.voltage);

  const tc = TC_RANGES.find((r) => corriente <= r.max);
  if (!tc) {
    return {
      error: `Corriente ${corriente.toFixed(2)} A excede 200 A. Fuera de rango estándar.`,
      corriente,
    };
  }

  const prefix = tipoInstalacion === "Aérea" ? "MK" : "MI";
  const modelo = `${prefix}-${cfg.modelSuffix}`;
  const mapKey = `${modelo}|${tc.ratio}`;
  const catalogConceptId = ECM_CATALOG_MAP[mapKey] || undefined;

  return {
    kva,
    tensionInput: tensionLabel,
    tensionReal: tensionKey,
    corriente: parseFloat(corriente.toFixed(2)),
    modelo,
    tpRatio: cfg.tpLabel,
    tcRatio: tc.label,
    tipoInstalacion,
    fueraDeRango: false,
    catalogConceptId,
  };
}

/**
 * Busca el concepto de catálogo que corresponde a un resultado ECM
 */
export function findECMCatalogConcept(
  ecm: ECMSelection,
  catalog: CatalogConcept[]
): CatalogConcept | undefined {
  if (!ecm.catalogConceptId) return undefined;
  return catalog.find((c) => c.id === ecm.catalogConceptId && c.activo);
}

/**
 * Valida si una combinación tensión + instalación tiene ECM disponible en catálogo
 */
export function isECMAvailableInCatalog(
  tensionLabel: TensionUI,
  tipoInstalacion: TipoInstalacion,
  tcRatio: string
): boolean {
  const tensionKey = TENSION_MAP[tensionLabel];
  if (!tensionKey) return false;
  const cfg = ECM_CONFIG[tensionKey];
  const prefix = tipoInstalacion === "Aérea" ? "MK" : "MI";
  const modelo = `${prefix}-${cfg.modelSuffix}`;
  const mapKey = `${modelo}|${tcRatio}`;
  return !!ECM_CATALOG_MAP[mapKey];
}

/**
 * Genera la descripción legible del ECM para mostrar en la cotización
 */
export function describeECM(ecm: ECMSelection): string {
  return `ECM ${ecm.modelo}, TP ${ecm.tpRatio}, TC ${ecm.tcRatio}, ${ecm.tipoInstalacion}, ${ecm.tensionReal}, ${ecm.corriente} A`;
}
