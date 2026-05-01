// ═══════════════════════════════════════════════════════════════
// Tipos del Motor ECM (Equipo Compacto de Medición)
// ═══════════════════════════════════════════════════════════════

import type { TensionReal, TipoInstalacion } from "./catalog";

export interface ECMSelection {
  kva: number;
  tensionInput: string;
  tensionReal: TensionReal;
  corriente: number;
  modelo: string;
  tpRatio: string;
  tcRatio: string;
  tipoInstalacion: TipoInstalacion;
  fueraDeRango: boolean;
  catalogConceptId?: string;
  descripcionCatalogo?: string;
}

export interface ECMError {
  error: string;
  corriente?: number;
}

export type ECMResult = ECMSelection | ECMError;

export function isECMError(result: ECMResult): result is ECMError {
  return "error" in result;
}

export interface ECMConfig {
  voltage: number;
  tpRatio: string;
  tpLabel: string;
  modelSuffix: string;
  maxEquip: string;
}

export interface TCRange {
  max: number;
  ratio: string;
  label: string;
}

export interface ECMRuleRow {
  tensionUI: string;
  tensionReal: string;
  voltaje: number;
  tipoInstalacion: TipoInstalacion;
  prefijoModelo: string;
  modeloEsperado: string;
  tpRatio: string;
  tcRatio: string;
  corrienteMaxA: number;
  disponibleEnCatalogo: "SI" | "NO" | "PARCIAL";
  catalogId?: string;
  nota?: string;
}
