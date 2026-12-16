// ═══════════════════════════════════════════════════════════════
// Hook: useCatalog — Estado y operaciones del catálogo
//
// El catálogo ahora se GUARDA en el navegador (localStorage versionado,
// el mismo mecanismo de las cotizaciones). Antes se cargaba siempre de
// la lista fija del código y cualquier cambio se perdía al recargar.
//
// Conceptos base nuevos que se agreguen al código en el futuro aparecen
// solos (se fusionan con lo guardado), excepto los que borraste a mano.
// ═══════════════════════════════════════════════════════════════

import { useState, useMemo, useCallback, useEffect } from "react";
import type { CatalogConcept, CatalogBlock, TensionUI, TipoInstalacion } from "../types/catalog";
import { INITIAL_CATALOG } from "../data/catalogData";
import {
  filterCatalog,
  countByBloque,
  getCompatibleConcepts,
  mergeCatalogWithBase,
  isValidCatalogState,
  type StoredCatalog,
} from "../utils/catalogUtils";
import { loadStorage, saveStorage } from "../utils/storage";

export interface CatalogFilters {
  search: string;
  bloque: CatalogBlock | "Todos";
  tension: TensionUI | "Todos";
  instalacion: TipoInstalacion | "Todos";
}

export const CATALOG_KEY = "cotizador-dgh-catalog";
export const CATALOG_VERSION = 1;

const EMPTY_STORED: StoredCatalog = { concepts: [], removedIds: [], customized: false };

function loadCatalogState(): StoredCatalog {
  const stored = loadStorage<StoredCatalog>(CATALOG_KEY, EMPTY_STORED, {
    version: CATALOG_VERSION,
    validate: isValidCatalogState,
  });
  return mergeCatalogWithBase(stored, INITIAL_CATALOG);
}

export function useCatalog() {
  const [state, setState] = useState<StoredCatalog>(loadCatalogState);
  const catalog = state.concepts;

  // Persistir cada cambio (solo si el usuario ya modificó algo, para no
  // congelar el catálogo base en navegadores que nunca lo tocaron).
  useEffect(() => {
    if (state.customized) {
      saveStorage(CATALOG_KEY, state, { version: CATALOG_VERSION });
    }
  }, [state]);

  const [filters, setFilters] = useState<CatalogFilters>({
    search: "",
    bloque: "Todos",
    tension: "Todos",
    instalacion: "Todos",
  });

  const filtered = useMemo(
    () =>
      filterCatalog(catalog, {
        search: filters.search,
        bloque: filters.bloque,
        tension: filters.tension,
        instalacion: filters.instalacion,
        soloActivos: false, // Mostrar todos, marcar inactivos visualmente
      }),
    [catalog, filters]
  );

  const counts = useMemo(() => countByBloque(catalog), [catalog]);

  const stats = useMemo(
    () => ({
      total: catalog.length,
      activos: catalog.filter((c) => c.activo).length,
      equipos: counts.Equipos,
      materiales: counts.Materiales,
      servicios: counts.Servicios,
      manoObra: counts["Mano de obra"],
    }),
    [catalog, counts]
  );

  const mutate = useCallback(
    (fn: (prev: StoredCatalog) => StoredCatalog) =>
      setState((prev) => ({ ...fn(prev), customized: true })),
    []
  );

  const updateConcept = useCallback(
    (updated: CatalogConcept) =>
      mutate((prev) => ({
        ...prev,
        concepts: prev.concepts.map((c) => (c.id === updated.id ? updated : c)),
      })),
    [mutate]
  );

  const toggleActive = useCallback(
    (id: string) =>
      mutate((prev) => ({
        ...prev,
        concepts: prev.concepts.map((c) => (c.id === id ? { ...c, activo: !c.activo } : c)),
      })),
    [mutate]
  );

  const addConcept = useCallback(
    (concept: CatalogConcept) =>
      mutate((prev) => ({ ...prev, concepts: [...prev.concepts, concept] })),
    [mutate]
  );

  const removeConcept = useCallback(
    (id: string) =>
      mutate((prev) => ({
        ...prev,
        concepts: prev.concepts.filter((c) => c.id !== id),
        removedIds: prev.removedIds.includes(id) ? prev.removedIds : [...prev.removedIds, id],
      })),
    [mutate]
  );

  /** Reemplaza el catálogo completo (importar archivo / restaurar respaldo). */
  const replaceCatalog = useCallback(
    (concepts: CatalogConcept[]) =>
      mutate(() => ({
        concepts,
        // Lo que no venga en el archivo se considera borrado a propósito.
        removedIds: INITIAL_CATALOG.filter((b) => !concepts.some((c) => c.id === b.id)).map(
          (b) => b.id
        ),
        customized: true,
      })),
    [mutate]
  );

  /** Vuelve al catálogo base del código (descarta cambios locales). */
  const resetToBase = useCallback(() => {
    setState({ concepts: INITIAL_CATALOG, removedIds: [], customized: false });
    try {
      localStorage.removeItem(CATALOG_KEY);
    } catch {
      // sin almacenamiento: nada que limpiar
    }
  }, []);

  const getCompatible = useCallback(
    (tension: TensionUI, instalacion: TipoInstalacion) =>
      getCompatibleConcepts(catalog, tension, instalacion),
    [catalog]
  );

  const findById = useCallback(
    (id: string) => catalog.find((c) => c.id === id),
    [catalog]
  );

  return {
    catalog,
    customized: state.customized,
    filtered,
    filters,
    setFilters,
    stats,
    counts,
    updateConcept,
    toggleActive,
    addConcept,
    removeConcept,
    replaceCatalog,
    resetToBase,
    getCompatible,
    findById,
  };
}
