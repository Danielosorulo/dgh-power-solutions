// ═══════════════════════════════════════════════════════════════
// Hook: useCatalog — Estado y operaciones del catálogo
// ═══════════════════════════════════════════════════════════════

import { useState, useMemo, useCallback } from "react";
import type { CatalogConcept, CatalogBlock, TensionUI, TipoInstalacion } from "../types/catalog";
import { INITIAL_CATALOG } from "../data/catalogData";
import { filterCatalog, countByBloque, getCompatibleConcepts } from "../utils/catalogUtils";

export interface CatalogFilters {
  search: string;
  bloque: CatalogBlock | "Todos";
  tension: TensionUI | "Todos";
  instalacion: TipoInstalacion | "Todos";
}

export function useCatalog() {
  const [catalog, setCatalog] = useState<CatalogConcept[]>(INITIAL_CATALOG);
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

  const updateConcept = useCallback(
    (updated: CatalogConcept) => {
      setCatalog((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    },
    []
  );

  const toggleActive = useCallback(
    (id: string) => {
      setCatalog((prev) =>
        prev.map((c) => (c.id === id ? { ...c, activo: !c.activo } : c))
      );
    },
    []
  );

  const getCompatible = useCallback(
    (tension: TensionUI, instalacion: TipoInstalacion) =>
      getCompatibleConcepts(catalog, tension, instalacion),
    [catalog]
  );

  const addConcept = useCallback(
    (concept: CatalogConcept) => {
      setCatalog((prev) => [...prev, concept]);
    },
    []
  );

  const removeConcept = useCallback(
    (id: string) => {
      setCatalog((prev) => prev.filter((c) => c.id !== id));
    },
    []
  );

  const findById = useCallback(
    (id: string) => catalog.find((c) => c.id === id),
    [catalog]
  );

  return {
    catalog,
    setCatalog,
    filtered,
    filters,
    setFilters,
    stats,
    counts,
    updateConcept,
    toggleActive,
    addConcept,
    removeConcept,
    getCompatible,
    findById,
  };
}
