// ═══════════════════════════════════════════════════════════════
// Reglas ECM — Configuración, rangos TC, y mapeo de tensión
// Fuente: 03_Reglas_ECM del Excel_Maestro_Catalogo_Normalizacion_CDC_v2.xlsx
// ═══════════════════════════════════════════════════════════════

import type { ECMConfig, TCRange, ECMRuleRow } from "../types/ecm";
import type { TensionReal, TensionUI } from "../types/catalog";

/**
 * Mapeo de tensión de UI a tensión real (nominal)
 * "13 kV" → "13.8 kV", "23 kV" → "23 kV", "33 kV" → "34.5 kV"
 */
export const TENSION_MAP: Record<TensionUI, TensionReal> = {
  "13 kV": "13.8 kV",
  "23 kV": "23 kV",
  "33 kV": "34.5 kV",
};

/**
 * Configuración ECM por tensión real
 */
export const ECM_CONFIG: Record<TensionReal, ECMConfig> = {
  "13.8 kV": {
    voltage: 13800,
    tpRatio: "8400/120",
    tpLabel: "8400:120 V",
    modelSuffix: "17",
    maxEquip: "15 kV",
  },
  "23 kV": {
    voltage: 23000,
    tpRatio: "14400/120",
    tpLabel: "14400:120 V",
    modelSuffix: "24",
    maxEquip: "25.8 kV",
  },
  "34.5 kV": {
    voltage: 34500,
    tpRatio: "20125/115",
    tpLabel: "20125:115 V",
    modelSuffix: "36",
    maxEquip: "38 kV",
  },
};

/**
 * Rangos de TC — selección por corriente calculada
 * NO hay TC 100:5 (eliminado por decisión de diseño)
 * 10:5 (≤10A), 50:5 (10–50A), 200:5 (50–200A), >200A = fuera de rango
 */
export const TC_RANGES: TCRange[] = [
  { max: 10, ratio: "10:5", label: "10:5 A" },
  { max: 50, ratio: "50:5", label: "50:5 A" },
  { max: 200, ratio: "200:5", label: "200:5 A" },
];

/**
 * Mapeo de modelo ECM → ID de catálogo
 * Permite auto-inserción del concepto correcto en la cotización
 * Convención: MK = Aérea, MI = Subterránea
 */
export const ECM_CATALOG_MAP: Record<string, string> = {
  // MK-17 (13.8 kV, Aérea)
  "MK-17|50:5": "31",
  "MK-17|200:5": "30",
  // MK-24 (23 kV, Aérea)
  "MK-24|50:5": "40",
  "MK-24|200:5": "29",
  // MK-36 (34.5 kV, Aérea)
  "MK-36|50:5": "36",
  "MK-36|200:5": "37",
  // MI-17 (13.8 kV, Subterránea)
  "MI-17|200:5": "38",
  // MI-24 (23 kV, Subterránea)
  "MI-24|10:5": "39A",
  "MI-24|50:5": "39B",
  "MI-24|200:5": "39C",
  // MI-36 (34.5 kV, Subterránea) — NO disponible en catálogo
};

/**
 * Reglas completas ECM extraídas del Excel (para referencia y validación)
 */
export const ECM_RULES: ECMRuleRow[] = [
  // 13.8 kV — Aérea (MK-17)
  { tensionUI: "13 kV", tensionReal: "13.8 kV", voltaje: 13800, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-17", tpRatio: "8400/120", tcRatio: "10:5", corrienteMaxA: 10, disponibleEnCatalogo: "NO", nota: "Sin esa relación TC en catálogo" },
  { tensionUI: "13 kV", tensionReal: "13.8 kV", voltaje: 13800, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-17", tpRatio: "8400/120", tcRatio: "50:5", corrienteMaxA: 50, disponibleEnCatalogo: "SI", catalogId: "31" },
  { tensionUI: "13 kV", tensionReal: "13.8 kV", voltaje: 13800, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-17", tpRatio: "8400/120", tcRatio: "200:5", corrienteMaxA: 200, disponibleEnCatalogo: "SI", catalogId: "30" },
  // 13.8 kV — Subterránea (MI-17)
  { tensionUI: "13 kV", tensionReal: "13.8 kV", voltaje: 13800, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-17", tpRatio: "8400/120", tcRatio: "10:5", corrienteMaxA: 10, disponibleEnCatalogo: "NO", nota: "Sin esa relación TC en catálogo" },
  { tensionUI: "13 kV", tensionReal: "13.8 kV", voltaje: 13800, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-17", tpRatio: "8400/120", tcRatio: "50:5", corrienteMaxA: 50, disponibleEnCatalogo: "NO", nota: "Sin esa relación TC en catálogo" },
  { tensionUI: "13 kV", tensionReal: "13.8 kV", voltaje: 13800, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-17", tpRatio: "8400/120", tcRatio: "200:5", corrienteMaxA: 200, disponibleEnCatalogo: "SI", catalogId: "38" },
  // 23 kV — Aérea (MK-24)
  { tensionUI: "23 kV", tensionReal: "23 kV", voltaje: 23000, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-24", tpRatio: "14400/120", tcRatio: "10:5", corrienteMaxA: 10, disponibleEnCatalogo: "NO", nota: "Sin esa relación TC en catálogo" },
  { tensionUI: "23 kV", tensionReal: "23 kV", voltaje: 23000, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-24", tpRatio: "14400/120", tcRatio: "50:5", corrienteMaxA: 50, disponibleEnCatalogo: "SI", catalogId: "40" },
  { tensionUI: "23 kV", tensionReal: "23 kV", voltaje: 23000, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-24", tpRatio: "14400/120", tcRatio: "200:5", corrienteMaxA: 200, disponibleEnCatalogo: "SI", catalogId: "29" },
  // 23 kV — Subterránea (MI-24)
  { tensionUI: "23 kV", tensionReal: "23 kV", voltaje: 23000, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-24", tpRatio: "14400/120", tcRatio: "10:5", corrienteMaxA: 10, disponibleEnCatalogo: "SI", catalogId: "39A" },
  { tensionUI: "23 kV", tensionReal: "23 kV", voltaje: 23000, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-24", tpRatio: "14400/120", tcRatio: "50:5", corrienteMaxA: 50, disponibleEnCatalogo: "SI", catalogId: "39B" },
  { tensionUI: "23 kV", tensionReal: "23 kV", voltaje: 23000, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-24", tpRatio: "14400/120", tcRatio: "200:5", corrienteMaxA: 200, disponibleEnCatalogo: "SI", catalogId: "39C" },
  // 34.5 kV — Aérea (MK-36)
  { tensionUI: "33 kV", tensionReal: "34.5 kV", voltaje: 34500, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-36", tpRatio: "20125/115", tcRatio: "10:5", corrienteMaxA: 10, disponibleEnCatalogo: "NO", nota: "Sin esa relación TC en catálogo" },
  { tensionUI: "33 kV", tensionReal: "34.5 kV", voltaje: 34500, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-36", tpRatio: "20125/115", tcRatio: "50:5", corrienteMaxA: 50, disponibleEnCatalogo: "SI", catalogId: "36" },
  { tensionUI: "33 kV", tensionReal: "34.5 kV", voltaje: 34500, tipoInstalacion: "Aérea", prefijoModelo: "MK", modeloEsperado: "MK-36", tpRatio: "20125/115", tcRatio: "200:5", corrienteMaxA: 200, disponibleEnCatalogo: "SI", catalogId: "37" },
  // 34.5 kV — Subterránea (MI-36) — NINGUNO disponible
  { tensionUI: "33 kV", tensionReal: "34.5 kV", voltaje: 34500, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-36", tpRatio: "20125/115", tcRatio: "10:5", corrienteMaxA: 10, disponibleEnCatalogo: "NO", nota: "Modelo no encontrado en catálogo" },
  { tensionUI: "33 kV", tensionReal: "34.5 kV", voltaje: 34500, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-36", tpRatio: "20125/115", tcRatio: "50:5", corrienteMaxA: 50, disponibleEnCatalogo: "NO", nota: "Modelo no encontrado en catálogo" },
  { tensionUI: "33 kV", tensionReal: "34.5 kV", voltaje: 34500, tipoInstalacion: "Subterránea", prefijoModelo: "MI", modeloEsperado: "MI-36", tpRatio: "20125/115", tcRatio: "200:5", corrienteMaxA: 200, disponibleEnCatalogo: "NO", nota: "Modelo no encontrado en catálogo" },
];
