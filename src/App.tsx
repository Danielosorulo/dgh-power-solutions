// ═══════════════════════════════════════════════════════════════
// App.tsx — Cotizador DGH Power Solutions
// Catálogo único: bloques Equipos / Materiales / Servicios / Mano de obra.
// ═══════════════════════════════════════════════════════════════

import { useState, useCallback, useEffect } from "react";
import type { Quote, QuoteFormData } from "./types/quote";
import { useCatalog } from "./hooks/useCatalog";
import { generateFolio, generateId, todayISO, createECMQuoteItem } from "./utils/quoteUtils";
import { DEFAULT_TIPO_CAMBIO } from "./utils/currencyUtils";
import { loadStorage, saveStorage } from "./utils/storage";

// Components
import { Sidebar } from "./components/layout/Sidebar";
import { Topbar } from "./components/layout/Topbar";
import { Dashboard } from "./components/dashboard/Dashboard";
import { CatalogPage } from "./components/catalog/CatalogPage";
import { NewQuoteForm } from "./components/quote/NewQuoteForm";
import { QuoteEditor } from "./components/quote/QuoteEditor";
import { QuotePreview } from "./components/quote/QuotePreview";
import { QuoteHistory } from "./components/history/QuoteHistory";
import { DedupReportPage } from "./components/dedup/DedupReportPage";
import { StorageToast } from "./components/shared/StorageToast";
import { useTheme } from "./hooks/useTheme";

// ─── Versionado de localStorage ─────────────────────────────────
const QUOTES_VERSION = 1;
const QUOTES_KEY = "cotizador-dgh-quotes";

const QUOTES_MIGRATIONS = {} as const;

export default function App() {
  const [view, setView] = useState("dashboard");
  const [quotes, setQuotes] = useState<Quote[]>(() =>
    loadStorage<Quote[]>(QUOTES_KEY, [], {
      version: QUOTES_VERSION,
      migrations: QUOTES_MIGRATIONS,
      validate: (v) => Array.isArray(v),
    })
  );
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);

  // Persistencia: si falla (cuota llena, modo privado), `saveStorage`
  // emite un evento que `<StorageToast />` recoge y muestra al usuario.
  useEffect(() => {
    saveStorage(QUOTES_KEY, quotes, { version: QUOTES_VERSION });
  }, [quotes]);

  const {
    catalog,
    stats,
    updateConcept,
    toggleActive,
    addConcept,
    removeConcept,
    findById,
  } = useCatalog();

  // ── Crear cotización ────────────────────────────────────
  const createQuote = useCallback(
    (data: QuoteFormData) => {
      const newQ: Quote = {
        id: generateId(),
        folio: generateFolio(quotes.length),
        cliente: data.cliente,
        proyecto: data.proyecto,
        tension: data.tension,
        tipoInstalacion: data.tipoInstalacion,
        kva: data.kva ? parseFloat(data.kva) : "",
        tipoCambio: data.tipoCambio || DEFAULT_TIPO_CAMBIO,
        indirectosPct: 0,
        ivaPct: 16,
        observaciones: "",
        alcance: data.alcance,
        fecha: todayISO(),
        ecm: data.ecm,
        items: [],
        anticipoPct: data.anticipoPct ?? 50,
        finiquitoPct: data.finiquitoPct ?? 50,
        diasHabiles: data.diasHabiles ?? 15,
        vigenciaDias: data.vigenciaDias ?? 30,
        atencion: data.atencion ?? "",
        lugar: data.lugar,
        factorUtilidad: data.factorUtilidad ?? 30,
      };

      // Auto-insertar ECM si hay concepto disponible en catálogo
      if (data.ecm && data.ecm.catalogConceptId) {
        const concept = findById(data.ecm.catalogConceptId);
        if (concept) {
          newQ.items = [createECMQuoteItem(concept, data.ecm)];
        }
      }

      setCurrentQuote(newQ);
      setView("quote-edit");
    },
    [quotes.length, findById]
  );

  // ── Guardar cotización ──────────────────────────────────
  const saveQuote = useCallback((q: Quote) => {
    setQuotes((prev) => {
      const idx = prev.findIndex((x) => x.id === q.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = q;
        return updated;
      }
      return [...prev, q];
    });
    setCurrentQuote(null);
    setView("history");
  }, []);

  // ── Duplicar cotización ─────────────────────────────────
  const duplicateQuote = useCallback(
    (q: Quote) => {
      const dup: Quote = {
        ...q,
        id: generateId(),
        folio: generateFolio(quotes.length),
        fecha: todayISO(),
        items: q.items.map((it) => ({
          ...it,
          id: generateId(),
        })),
      };
      setCurrentQuote(dup);
      setView("quote-edit");
    },
    [quotes.length]
  );

  // ── Eliminar cotización ─────────────────────────────────
  const deleteQuote = useCallback((id: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
  }, []);

  // ── Sidebar y tema ──────────────────────────────────────
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // ── Breadcrumbs por vista ───────────────────────────────
  const tbConfig: Record<string, { crumbs: string[] }> = {
    dashboard: { crumbs: ["Cotizador DGH", "Panel"] },
    "new-quote": { crumbs: ["Cotizador DGH", "Cotizaciones", "Nueva"] },
    "quote-edit": { crumbs: ["Cotizador DGH", "Cotizaciones", currentQuote?.folio || "Editor"] },
    "quote-preview": { crumbs: ["Cotizador DGH", "Cotizaciones", currentQuote?.folio || "—", "Vista previa"] },
    catalog: { crumbs: ["Cotizador DGH", "Catálogo"] },
    history: { crumbs: ["Cotizador DGH", "Histórico"] },
    dedup: { crumbs: ["Cotizador DGH", "Herramientas", "Duplicados"] },
  };
  const tb = tbConfig[view] ?? { crumbs: ["Cotizador DGH"] };

  return (
    <div className="app" data-collapsed={sidebarCollapsed}>
      <Sidebar
        view={view}
        setView={setView}
        currentFolio={currentQuote?.folio}
      />

      <div className="main">
        <Topbar
          breadcrumbs={tb.crumbs}
          folio={view === "quote-edit" || view === "quote-preview" ? currentQuote?.folio : undefined}
          collapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {view === "dashboard" && (
          <Dashboard
            stats={stats}
            quotes={quotes}
            cotizaciones={quotes.length}
            setView={setView}
            setCurrentQuote={setCurrentQuote}
          />
        )}



        {view === "catalog" && (
          <CatalogPage
            catalog={catalog}
            onUpdateConcept={updateConcept}
            onToggleActive={toggleActive}
            onAddConcept={addConcept}
            onRemoveConcept={removeConcept}
          />
        )}

        {view === "new-quote" && (
          <NewQuoteForm
            onCreateQuote={createQuote}
            onCancel={() => setView("dashboard")}
          />
        )}

        {view === "quote-edit" && currentQuote && (
          <QuoteEditor
            quote={currentQuote}
            setQuote={setCurrentQuote}
            catalog={catalog}
            onSave={saveQuote}
            onPreview={() => setView("quote-preview")}
          />
        )}

        {view === "quote-preview" && currentQuote && (
          <QuotePreview
            quote={currentQuote}
            onBack={() => setView("quote-edit")}
          />
        )}

        {view === "history" && (
          <QuoteHistory
            quotes={quotes}
            onEdit={(q) => {
              setCurrentQuote(q);
              setView("quote-edit");
            }}
            onPreview={(q) => {
              setCurrentQuote(q);
              setView("quote-preview");
            }}
            onDuplicate={duplicateQuote}
            onDelete={deleteQuote}
            setView={setView}
          />
        )}

        {view === "dedup" && <DedupReportPage />}
      </div>

      <StorageToast />
    </div>
  );
}
