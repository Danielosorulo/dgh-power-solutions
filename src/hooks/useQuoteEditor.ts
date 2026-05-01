// ═══════════════════════════════════════════════════════════════
// Hook: useQuoteEditor — Estado y operaciones de la cotización
// (catálogo único)
// ═══════════════════════════════════════════════════════════════

import { useState, useMemo, useCallback } from "react";
import type { CatalogConcept, TensionUI } from "../types/catalog";
import type { Quote, QuoteItem, QuoteTotals } from "../types/quote";
import type { ECMSelection } from "../types/ecm";
import {
  calculateTotals,
  groupItemsByBloque,
  createQuoteItem,
  createECMQuoteItem,
} from "../utils/quoteUtils";
import { getCompatibleConcepts } from "../utils/catalogUtils";

interface UseQuoteEditorParams {
  quote: Quote;
  setQuote: (q: Quote) => void;
  catalog: CatalogConcept[];
}

export function useQuoteEditor({ quote, setQuote, catalog }: UseQuoteEditorParams) {
  const [search, setSearch] = useState("");
  const [filterBloque, setFilterBloque] = useState<string>("Todos");

  // ── Conceptos compatibles con la cotización actual ──
  const compatibleCatalog = useMemo(() => {
    return getCompatibleConcepts(
      catalog,
      quote.tension as TensionUI,
      quote.tipoInstalacion
    );
  }, [catalog, quote.tension, quote.tipoInstalacion]);

  // ── Filtro por búsqueda y bloque ──
  const filteredCatalog = useMemo(() => {
    return compatibleCatalog.filter((c) => {
      if (filterBloque !== "Todos" && c.bloque !== filterBloque) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          c.descripcion.toLowerCase().includes(s) ||
          c.codigo.toLowerCase().includes(s) ||
          c.rubroInterno.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [compatibleCatalog, search, filterBloque]);

  // ── Totales ──
  const totals: QuoteTotals = useMemo(() => calculateTotals(quote), [quote]);

  // ── Items agrupados por bloque ──
  const itemsByBloque = useMemo(
    () => groupItemsByBloque(quote.items),
    [quote.items]
  );

  // ── Verificar si un concepto ya está en la cotización ──
  const isInQuote = useCallback(
    (conceptId: string) => quote.items.some((it) => it.conceptoId === conceptId),
    [quote.items]
  );

  // ── Toggle concepto ──
  const toggleItem = useCallback(
    (concept: CatalogConcept) => {
      const exists = quote.items.find((it) => it.conceptoId === concept.id);
      if (exists) {
        setQuote({
          ...quote,
          items: quote.items.filter((it) => it.conceptoId !== concept.id),
        });
      } else {
        const newItem = createQuoteItem(concept);
        setQuote({ ...quote, items: [...quote.items, newItem] });
      }
    },
    [quote, setQuote]
  );

  // ── Actualizar un campo de un item ──
  const updateItem = useCallback(
    (itemId: string, key: keyof QuoteItem, value: unknown) => {
      setQuote({
        ...quote,
        items: quote.items.map((it) =>
          it.id === itemId ? { ...it, [key]: value } : it
        ),
      });
    },
    [quote, setQuote]
  );

  // ── Remover un item ──
  const removeItem = useCallback(
    (itemId: string) => {
      setQuote({
        ...quote,
        items: quote.items.filter((it) => it.id !== itemId),
      });
    },
    [quote, setQuote]
  );

  // ── Auto-insertar ECM como item de cotización ──
  const insertECMItem = useCallback(
    (ecm: ECMSelection) => {
      if (!ecm.catalogConceptId) return;
      const concept = catalog.find((c) => c.id === ecm.catalogConceptId);
      if (!concept) return;

      const withoutOldECM = quote.items.filter(
        (it) => it.origen !== "ecm_auto"
      );
      const newItem = createECMQuoteItem(concept, ecm);
      setQuote({
        ...quote,
        ecm,
        items: [newItem, ...withoutOldECM],
      });
    },
    [quote, setQuote, catalog]
  );

  // ── Actualizar campo de la cotización ──
  const updateQuoteField = useCallback(
    <K extends keyof Quote>(key: K, value: Quote[K]) => {
      setQuote({ ...quote, [key]: value });
    },
    [quote, setQuote]
  );

  return {
    // Estado de filtros
    search,
    setSearch,
    filterBloque,
    setFilterBloque,

    // Datos calculados
    compatibleCatalog,
    filteredCatalog,
    totals,
    itemsByBloque,

    // Operaciones
    isInQuote,
    toggleItem,
    updateItem,
    removeItem,
    insertECMItem,
    updateQuoteField,
  };
}
