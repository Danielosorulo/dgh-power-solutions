// ═══════════════════════════════════════════════════════════════
// Hook: useECMSelection — Cálculo reactivo del ECM
// ═══════════════════════════════════════════════════════════════

import { useMemo } from "react";
import type { TensionUI, TipoInstalacion, CatalogConcept } from "../types/catalog";
import type { ECMResult, ECMSelection } from "../types/ecm";
import { isECMError } from "../types/ecm";
import { calcularECM, findECMCatalogConcept } from "../utils/ecmUtils";

interface UseECMSelectionParams {
  kva: string | number;
  tension: TensionUI;
  tipoInstalacion: TipoInstalacion;
  catalog?: CatalogConcept[];
}

interface UseECMSelectionResult {
  ecmResult: ECMResult | null;
  ecmSelection: ECMSelection | null;
  ecmError: string | null;
  ecmConcept: CatalogConcept | undefined;
  corriente: number | null;
}

export function useECMSelection({
  kva,
  tension,
  tipoInstalacion,
  catalog = [],
}: UseECMSelectionParams): UseECMSelectionResult {
  const parsedKva = typeof kva === "string" ? parseFloat(kva) : kva;

  const ecmResult = useMemo<ECMResult | null>(() => {
    if (!parsedKva || parsedKva <= 0) return null;
    return calcularECM(parsedKva, tension, tipoInstalacion);
  }, [parsedKva, tension, tipoInstalacion]);

  const ecmSelection = useMemo<ECMSelection | null>(() => {
    if (!ecmResult || isECMError(ecmResult)) return null;
    return ecmResult;
  }, [ecmResult]);

  const ecmError = useMemo<string | null>(() => {
    if (!ecmResult) return null;
    if (isECMError(ecmResult)) return ecmResult.error;
    return null;
  }, [ecmResult]);

  const ecmConcept = useMemo<CatalogConcept | undefined>(() => {
    if (!ecmSelection) return undefined;
    return findECMCatalogConcept(ecmSelection, catalog);
  }, [ecmSelection, catalog]);

  const corriente = useMemo<number | null>(() => {
    if (!ecmResult) return null;
    if (isECMError(ecmResult)) return ecmResult.corriente ?? null;
    return ecmResult.corriente;
  }, [ecmResult]);

  return {
    ecmResult,
    ecmSelection,
    ecmError,
    ecmConcept,
    corriente,
  };
}
